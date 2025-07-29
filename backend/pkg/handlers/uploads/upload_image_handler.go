package uploads

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
)

func UploadImageHandler(w http.ResponseWriter, r *http.Request) Types.UploadedImage {
	const maxUploadSize = 20 * 1024 * 1024 // 20MB

	err := r.ParseMultipartForm(maxUploadSize + 1)
	if err != nil {
		utils.LogInfo("UploadImageHandler", "Image too large: %v", err)
		w.WriteHeader(http.StatusRequestEntityTooLarge)
		return Types.UploadedImage{}
	}

	file, _, err := r.FormFile("image")
	if err != nil {
		utils.LogInfo("UploadImageHandler", "Error reading file: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}
	defer file.Close()

	fileBytes, err := io.ReadAll(file)
	if err != nil {
		utils.LogInfo("UploadImageHandler", "Error reading file: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	encoded := base64.StdEncoding.EncodeToString(fileBytes)

	var b bytes.Buffer
	formData := multipart.NewWriter(&b)

	fw, err := formData.CreateFormField("source")

	if err != nil {
		utils.LogInfo("UploadImageHandler", "Error creating source form field: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	if _, err = fw.Write([]byte(encoded)); err != nil {
		utils.LogInfo("UploadImageHandler", "Error writing to source form field: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}
	formData.Close()

	apiKey, exists := os.LookupEnv("FREEIMAGEHOST_API_KEY")

	if !exists {
		utils.LogInfo("UploadImageHandler", "API key not found")
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	req, err := http.NewRequest("POST", fmt.Sprintf("https://freeimage.host/api/1/upload?key=%s", apiKey), &b)
	if err != nil {
		utils.LogInfo("UploadImageHandler", "Error creating request: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	req.Header.Set("Content-Type", formData.FormDataContentType())

	client := &http.Client{}

	resp, err := client.Do(req)
	if err != nil {
		utils.LogInfo("UploadImageHandler", "Error sending request: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		utils.LogInfo("UploadImageHandler", "Error reading response: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	var uploadedImage Types.UploadedImage

	jsonUnmarshalErr := json.Unmarshal(respBody, &uploadedImage)

	if jsonUnmarshalErr != nil {
		utils.LogInfo("UploadImageHandler", "Error unmarshalling response: %v", jsonUnmarshalErr)
		w.WriteHeader(http.StatusInternalServerError)
		return Types.UploadedImage{}
	}

	return uploadedImage
}
