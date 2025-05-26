package chat_utils

import (
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func MarkChatMessageRead(msgData map[string]any) {
	senderId := int(msgData["senderId"].(float64))
	receiverId := int(msgData["receiverId"].(float64))

	groupId, groupIdExists := msgData["groupId"].(float64)

	query := `UPDATE chats SET isRead = 1 WHERE senderId = ? AND receiverId = ?`

	if groupIdExists {
		query += ` AND groupId = ?`
	}

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("Utils", "Error preparing statement: %v", err)
		return
	}
	defer stmt.Close()

	if groupIdExists {
		_, err = stmt.Exec(senderId, receiverId, int(groupId))
	} else {
		_, err = stmt.Exec(senderId, receiverId)
	}

	if err != nil {
		utils.LogInfo("Utils", "Error executing statement: %v", err)
		return
	}
}
