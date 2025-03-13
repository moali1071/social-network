package auth

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strings"
)

type AuthRegisterBody struct {
	FirstName      string `json:"firstName"`
	LastName       string `json:"lastName"`
	Gender         string `json:"gender"`
	DateOfBirth    string `json:"dateOfBirth"`
	Nickname       string `json:"nickname,omitempty"`
	Email          string `json:"email"`
	Password       string `json:"password"`
	ProfilePicture string `json:"profilePicture,omitempty"`
	Bio            string `json:"bio,omitempty"`
}

func AuthRegisterHandler(w http.ResponseWriter, r *http.Request) {
	var body AuthRegisterBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("AuthRegisterHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	hashedPassword, hashErr := utils.HashPassword(body.Password)
	if hashErr != nil {
		utils.LogInfo("AuthRegisterHandler", "Error hashing password: %v", hashErr)
		http.Error(w, "Error generating password hash", http.StatusInternalServerError)
		return
	}

	// If nickname is not provided, generate it from first name and last name
	if body.Nickname == "" {
		body.Nickname = strings.ToLower(body.FirstName[0:1] + body.LastName)
	}

	query := "INSERT INTO users (firstName, lastName, gender, dateOfBirth, nickname, email, password, profilePicture, bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"

	userAddExecErr := sqlite.PrepareAndExecute(query,
		body.FirstName,
		body.LastName,
		body.Gender,
		body.DateOfBirth,
		body.Nickname,
		body.Email,
		hashedPassword,
		body.ProfilePicture,
		body.Bio,
	)

	if userAddExecErr != nil {
		utils.LogInfo("AuthRegisterHandler", "Error adding user to database: %v", userAddExecErr)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
