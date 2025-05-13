package chat_utils

import (
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func StoreChatMessage(msgData map[string]any) {
	senderId := int(msgData["senderId"].(float64))
	receiverId := int(msgData["receiverId"].(float64))
	msg := msgData["message"].(string)

	groupId, groupIdExists := msgData["groupId"].(float64)

	var query string
	var params []any

	if groupIdExists {
		query = `INSERT INTO chats (senderId, receiverId, message, isRead, groupId) VALUES (?, ?, ?, false, ?);`
		params = []any{senderId, receiverId, msg, int(groupId)}
	} else {
		query = `INSERT INTO chats (senderId, receiverId, message, isRead) VALUES (?, ?, ?, false);`
		params = []any{senderId, receiverId, msg}
	}

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("ChatUtils", "Error preparing statement: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(params...)
	if err != nil {
		utils.LogInfo("ChatUtils", "Error executing statement: %v", err)
		return
	}
}
