package chat_utils

import (
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func MarkChatMessageRead(msgData any) {
	data := msgData.(map[string]any)
	senderId := int(data["senderId"].(float64))
	receiverId := int(data["receiverId"].(float64))

	groupId, groupIdExists := data["groupId"].(float64)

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
