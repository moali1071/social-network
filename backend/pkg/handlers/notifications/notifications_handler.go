package notifications

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func NotificationsHandler(w http.ResponseWriter, r *http.Request) {
	params := r.URL.Query()
	userId := r.PathValue("userId")
	limit := params.Get("limit")
	offset := params.Get("offset")

	query := `SELECT json_group_array(
		json_object(
			'id', id,
			'receiverId', receiverId,
			'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', createdAt),
			'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', updatedAt),
			'type', type,
			'chat', json_object(
				'id', chatId,
				'senderId', chatSenderId,
				'receiverId', chatReceiverId,
				'groupId', chatGroupId,
				'message', chatMessage,
				'attachments', chatAttachments,
				'user', json_object(
					'id', chatUserId,
					'name', chatUserName,
					'nickname', chatUserNickname,
					'profilePicture', chatUserPfp
				)
			),
			'comment', json_object(
				'id', commentId,
				'authorId', commentAuthorId,
				'postId', commentPostId,
				'content', commentContent,
				'attachments', commentAttachments,
				'user', json_object(
					'id', commentUserId,
					'name', commentUserName,
					'nickname', commentUserNickname,
					'profilePicture', commentUserPfp
				)
			),
			'reaction', json_object(
				'id', rId,
				'authorId', rAuthorId,
				'postId', rPostId,
				'commentId', rCommentId,
				'chatId', rChatId,
				'reaction', reaction,
				'user', json_object(
					'id', reactionUserId,
					'name', reactionUserName,
					'nickname', reactionUserNickname,
					'profilePicture', reactionUserPfp
				)
			),
            'follow_accepted', json_object(
				'id', fId,
				'followerId', fFollowerId,
				'followingId', fFollowingId,
				'user', json_object(
					'id', followUserId,
					'name', followUserName,
					'nickname', followUserNickname,
					'profilePicture', followUserPfp
				)
			),
            'group_request_accepted', json_object(
				'id', grId,
				'senderId', grSenderId,
				'receiverId', grReceiverId,
				'groupId', grGroupId,
                'type', grType,
                'status', grStatus,
                'user', json_object(
					'id', grUserId,
					'name', grUserName,
					'nickname', grUserNickname,
					'profilePicture', grUserPfp
				)
			),
            'group_event', json_object(
                'id', groupEventId,
                'groupId', groupEventGroupId,
                'title', groupEventTitle,
                'user', json_object(
                    'id', groupEventUserId,
                    'name', groupEventUserName,
                    'nickname', groupEventUserNickname,
                    'profilePicture', groupEventUserPfp
                )
            ),
			'isRead', isRead
		)
	) AS notifications FROM (
	SELECT n.*, 
	c.id AS chatId, c.senderId AS chatSenderId, c.receiverId AS chatReceiverId, c.groupId AS chatGroupId, c.message AS chatMessage, c.attachments AS chatAttachments,
	cm.id AS commentId, cm.authorId AS commentAuthorId, cm.postId AS commentPostId, cm.content AS commentContent, cm.attachments AS commentAttachments,
	r.id AS rId, r.authorId AS rAuthorId, r.postId AS rPostId, r.commentId AS rCommentId, r.chatId AS rChatId, r.reaction,
    f.id AS fId, f.followerId AS fFollowerId, f.followingId AS fFollowingId,
    gr.id AS grId, gr.senderId AS grSenderId, gr.receiverId AS grReceiverId, gr.groupId AS grGroupId, gr.type AS grType, gr.status as grStatus,
    groupEvent.id AS groupEventId, groupEvent.groupId AS groupEventGroupId, groupEvent.title AS groupEventTitle,

	chatUser.id AS chatUserId,
	chatUser.firstName || ' ' || chatUser.lastName AS chatUserName,
	chatUser.nickname AS chatUserNickname,
	chatUser.profilePicture AS chatUserPfp,

	commentUser.id AS commentUserId,
	commentUser.firstName || ' ' || commentUser.lastName AS commentUserName,
	commentUser.nickname AS commentUserNickname,
	commentUser.profilePicture AS commentUserPfp,

	reactionUser.id AS reactionUserId,
	reactionUser.firstName || ' ' || reactionUser.lastName AS reactionUserName,
	reactionUser.nickname AS reactionUserNickname,
	reactionUser.profilePicture AS reactionUserPfp,

    followUser.id AS followUserId,
	followUser.firstName || ' ' || followUser.lastName AS followUserName,
	followUser.nickname AS followUserNickname,
	followUser.profilePicture AS followUserPfp,

    grUser.id AS grUserId,
	grUser.firstName || ' ' || grUser.lastName AS grUserName,
	grUser.nickname AS grUserNickname,
	grUser.profilePicture AS grUserPfp,

    groupEventUser.id AS groupEventUserId,
    groupEventUser.firstName || ' ' || groupEventUser.lastName AS groupEventUserName,
    groupEventUser.nickname AS groupEventUserNickname,
    groupEventUser.profilePicture AS groupEventUserPfp

	FROM Notifications n
	LEFT JOIN Chats c on n.chatId = c.id
	LEFT JOIN Users chatUser on c.senderId = chatUser.id

	LEFT JOIN Comments cm on n.commentId = cm.id
	LEFT JOIN Users commentUser on cm.authorId = commentUser.id

	LEFT JOIN Reactions r on n.reactionId = r.id
	LEFT JOIN Users reactionUser on r.authorId = reactionUser.id

    LEFT JOIN Follows f on n.followsId = f.id
    LEFT JOIN Users followUser on f.followerId = followUser.id

    LEFT JOIN GroupRequests gr on n.groupRequestId = gr.id
    LEFT JOIN Users grUser on gr.senderId = grUser.id

    LEFT JOIN GroupEvents groupEvent on n.groupEventId = groupEvent.id
    LEFT JOIN Users groupEventUser on groupEvent.authorId = groupEventUser.id

	WHERE n.receiverId = ?
	AND n.type IN ('follow_accepted', 'group_request_accepted', 'chat', 'comment', 'reaction', 'group_event')
	ORDER BY n.createdAt DESC
	LIMIT ? OFFSET ?
	)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("NotificationsHandler", err.Error())
		return
	}

	var notifsJson string
	err = stmt.QueryRow(userId, limit, offset).Scan(&notifsJson)
	if err != nil || notifsJson == "" {
		notifsJson = "[]" // Ensure empty array when no data
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"notifications": json.RawMessage(notifsJson),
	})
}
