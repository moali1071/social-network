package chat_utils

import (
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func StoreChatMessage(msgData map[string]any) {
    senderId := int(msgData["senderId"].(float64))
    msg := msgData["message"].(string)

    groupId, isGroupChat := msgData["groupId"].(float64)
    
    var query string
    var params []any

    if isGroupChat {
        // For group messages, we don't need receiverId
        query = `INSERT INTO chats (senderId, message, isRead, groupId) VALUES (?, ?, false, ?);`
        params = []any{senderId, msg, int(groupId)}
    } else {
        // For direct messages, we need receiverId
        receiverId := int(msgData["receiverId"].(float64))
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
