package users

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type UserUpdateBody struct {
	FirstName      string `json:"firstName"`
	LastName       string `json:"lastName"`
	Gender         string `json:"gender"`
	DateOfBirth    string `json:"dateOfBirth"`
	Nickname       string `json:"nickname,omitempty"`
	Email          string `json:"email"`
	Password       string `json:"password,omitempty"`
	IsPublic       string `json:"isPublic"`
	ProfilePicture string `json:"profilePicture,omitempty"`
	Bio            string `json:"bio,omitempty"`
}

func UserUpdateHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("id")

	var body UserUpdateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("UserEditHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var hashedPassword string
	if body.Password != "" {
		hashedPassword, err = utils.HashPassword(body.Password)
		if err != nil {
			utils.LogInfo("UserEditHandler", "Error hashing password: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
	}

	query := "UPDATE users SET firstName = ?, lastName = ?, gender = ?, dateOfBirth = ?, nickname = ?, email = ?, isPublic = ?, profilePicture = ?, bio = ?"
	args := []any{body.FirstName, body.LastName, body.Gender, body.DateOfBirth, body.Nickname, body.Email, body.IsPublic, body.ProfilePicture, body.Bio}

	if body.Password != "" {
		query += ", Password = ?"
		args = append(args, hashedPassword)
	}

	query += " WHERE id = ?"
	args = append(args, userId)

	_, execErr := sqlite.GetDB().Exec(query, args...)
	if execErr != nil {
		utils.LogInfo("UserEditHandler", "Error executing query: %v", execErr)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
