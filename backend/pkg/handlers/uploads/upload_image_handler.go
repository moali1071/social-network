package uploads

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"mime/multipart"
	"net/http"
	"os"
	Types "social-network/pkg/types"
)

func UploadImageHandler(w http.ResponseWriter, r *http.Request) Types.UploadedImage {
	const maxUploadSize = 20 * 1024 * 1024 // 20MB

	err := r.ParseMultipartForm(maxUploadSize + 1)
	if err != nil {
		log.Println("<UploadImageHandler> Image too large")
		w.WriteHeader(http.StatusRequestEntityTooLarge)
		return Types.UploadedImage{}
	}

	file, _, err := r.FormFile("image")
	if err != nil {
		log.Println("<UploadImageHandler> Error reading file")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}
	defer file.Close()

	fileBytes, err := io.ReadAll(file)
	if err != nil {
		log.Println("<UploadImageHandler> Error reading file")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	encoded := base64.StdEncoding.EncodeToString(fileBytes)

	var b bytes.Buffer
	formData := multipart.NewWriter(&b)

	fw, err := formData.CreateFormField("source")

	if err != nil {
		log.Println("<UploadImageHandler> Error creating source form field")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	if _, err = fw.Write([]byte(encoded)); err != nil {
		log.Println("<UploadImageHandler> Error writing to source form field")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}
	formData.Close()

	apiKey, exists := os.LookupEnv("FREEIMAGEHOST_API_KEY")

	if !exists {
		log.Println("<UploadImageHandler> API key not found")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	req, err := http.NewRequest("POST", fmt.Sprintf("https://freeimage.host/api/1/upload?key=%s", apiKey), &b)
	if err != nil {
		log.Println("<UploadImageHandler> Error creating request")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	req.Header.Set("Content-Type", formData.FormDataContentType())

	client := &http.Client{}

	resp, err := client.Do(req)
	if err != nil {
		log.Println("<UploadImageHandler> Error sending request")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		log.Println("<UploadImageHandler> Error reading response")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	var uploadedImage Types.UploadedImage

	jsonUnmarshalErr := json.Unmarshal(respBody, &uploadedImage)

	if jsonUnmarshalErr != nil {
		log.Println("<UploadImageHandler> Error unmarshalling response")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	return uploadedImage
}
