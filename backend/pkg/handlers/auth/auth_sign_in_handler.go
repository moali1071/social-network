package auth

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"regexp"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strings"
	"time"
)

type AuthSignInBody struct {
	Identifier string `json:"identifier"`
	Password   string `json:"password"`
}

func AuthSignInHandler(w http.ResponseWriter, r *http.Request) {
	var body AuthSignInBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("AuthSignInHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	identifier := strings.TrimSpace(body.Identifier)

	re := regexp.MustCompile(`^[\w-\.]+@([\w-]+\.)+[\w-]{2,}$`)
	isEmail := re.MatchString(identifier)

	password := body.Password

	if !isEmail && (len(identifier) < 3 || len(identifier) > 20) || len(password) < 8 || len(password) > 128 {
		utils.LogInfo("AuthSignInHandler", "Invalid identifier or password")
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	userQuery := "SELECT id, password FROM users WHERE "

	if isEmail {
		userQuery += "email = ?"
	} else {
		userQuery += "username = ?"
	}

	userStmt, userErr := sqlite.GetDB().Prepare(userQuery)
	if userErr != nil {
		utils.LogInfo("AuthSignInHandler", "Error preparing user query: %v", userErr)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer userStmt.Close()

	var userId int
	var hashedPassword string

	findUserErr := userStmt.QueryRow(identifier).Scan(&userId, &hashedPassword)
	switch {
	case findUserErr == sql.ErrNoRows:
		utils.LogInfo("AuthSignInHandler", "User not found")
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	case findUserErr != nil:
		utils.LogInfo("AuthSignInHandler", "Error finding user: %v", findUserErr)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	compareErr := utils.CompareHashAndPassword(hashedPassword, password)
	if compareErr != nil {
		utils.LogInfo("AuthSignInHandler", "Invalid password")
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	// Look for existing sessions and delete them
	sessionDeleteQuery := "DELETE FROM sessions WHERE userId = ?"

	sessionDeleteExecErr := sqlite.PrepareAndExecute(sessionDeleteQuery, userId)
	if sessionDeleteExecErr != nil {
		utils.LogInfo("AuthSignInHandler", "Error deleting existing sessions: %v", sessionDeleteExecErr)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	sessionId := utils.GenerateSessionID()

	createdAt := time.Now()
	expiresAt := createdAt.Add(24 * time.Hour)

	http.SetCookie(w, &http.Cookie{
		Name:    "sessionId",
		Value:   sessionId,
		Expires: expiresAt,
	})

	sessionsAddQuery := "INSERT INTO sessions (id, userId, createdAt, expiresAt) VALUES (?, ?, ?, ?)"

	sessionAddExecErr := sqlite.PrepareAndExecute(sessionsAddQuery, sessionId, userId, createdAt, expiresAt)
	if sessionAddExecErr != nil {
		utils.LogInfo("AuthSignInHandler", "Error adding session: %v", sessionAddExecErr)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
