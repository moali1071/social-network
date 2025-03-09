package posts

import (
	"net/http"
)

func PostsHandler(w http.ResponseWriter, r *http.Request) {
	// userIdStr := r.URL.Query().Get("userId")
	// limitStr := r.URL.Query().Get("limit")
	// offsetStr := r.URL.Query().Get("offset")

	// userId, err := strconv.Atoi(userIdStr)
	// if err != nil {
	// 	utils.LogInfo("PostsHandler", err.Error())
	// 	http.Error(w, "Invalid userId", http.StatusBadRequest)
	// 	return
	// }

	// limit, err := strconv.Atoi(limitStr)
	// if err != nil {
	// 	utils.LogInfo("PostsHandler", err.Error())
	// 	limit = 10 // default limit
	// }

	// offset, err := strconv.Atoi(offsetStr)
	// if err != nil {
	// 	utils.LogInfo("PostsHandler", err.Error())
	// 	offset = 0 // default offset
	// }

	// query := `SELECT json_group_array(
	// 	json_object(
	// 		'id', p.id,
	// 		'title', p.title,
	// 		'content', p.content,
	// 		'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', p.createdAt),
	// 		'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', p.updatedAt),
	// 		'author', json_object(
	// 			'id', u.id,
	// 			'firstName', u.firstName,
	// 			'lastName', u.lastName,
	// 			'name', CONCAT(u.firstName, ' ', u.lastName),
	// 			'nickname', u.nickname,
	// 			'profilePicture', u.profilePicture
	// 		),
	// 	)
	// ) AS posts
	// FROM Posts p
	// LEFT JOIN Users u ON p.authorId = u.id
	// WHERE (p.authorId = ? OR p.authorId IN (
	//     SELECT followingId
	//     FROM Follows
	//     	WHERE followerId = ?
	// )) AND (p.privacy = 'Public' OR p.privacy = 'Private')
	// LIMIT ? OFFSET ?`
}
