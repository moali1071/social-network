package notifications

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func RequestsHandler(w http.ResponseWriter, r *http.Request) {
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
		'follow_pending', CASE WHEN type = 'follow_pending' THEN json_object(
		'id', fId,
		'followerId', fFollowerId,
		'followingId', fFollowingId,
		'user', json_object(
			'id', followUserId,
			'name', followUserName,
			'nickname', followUserNickname,
			'profilePicture', followUserPfp
		)
		) ELSE NULL END,
		'group_request_pending', CASE WHEN type = 'group_request_pending' THEN json_object(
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
		) ELSE NULL END,
		'group_invite_pending', CASE WHEN type = 'group_invite_pending' THEN json_object(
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
		) ELSE NULL END,
		'isRead', isRead
	)
	) AS requests
	FROM (
	SELECT n.*, 
		f.id AS fId, f.followerId AS fFollowerId, f.followingId AS fFollowingId,
		gr.id AS grId, gr.senderId AS grSenderId, gr.receiverId AS grReceiverId, gr.groupId AS grGroupId, gr.type AS grType, gr.status AS grStatus,

		followUser.id AS followUserId,
		followUser.firstName || ' ' || followUser.lastName AS followUserName,
		followUser.nickname AS followUserNickname,
		followUser.profilePicture AS followUserPfp,

		grUser.id AS grUserId,
		grUser.firstName || ' ' || grUser.lastName AS grUserName,
		grUser.nickname AS grUserNickname,
		grUser.profilePicture AS grUserPfp

	FROM Notifications n
	LEFT JOIN Follows f ON n.followsId = f.id
	LEFT JOIN Users followUser ON f.followerId = followUser.id

	LEFT JOIN GroupRequests gr ON n.groupRequestId = gr.id
	LEFT JOIN Users grUser ON gr.senderId = grUser.id

	WHERE n.receiverId = ?
	AND n.type IN ('follow_pending', 'group_request_pending', 'group_invite_pending')
	ORDER BY n.createdAt DESC
	LIMIT ? OFFSET ?
	);`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("RequestsHandler", err.Error())
		return
	}

	var reqsJson string
	err = stmt.QueryRow(userId, limit, offset).Scan(&reqsJson)
	if err != nil || reqsJson == "" {
		reqsJson = "[]"
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"requests": json.RawMessage(reqsJson),
	})
}
