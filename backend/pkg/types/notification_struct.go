package types

import "time"

type Notification struct {
	ID int `json:"id"`
	ReceiverId int `json:"receiverId"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
	Type string `json:"type"`
	ChatId int `json:"chatId"`
	FollowsId int `json:"followsId"`
	PostId int `json:"postId"`
	CommentId int `json:"commentId"`
	GroupEventId int `json:"groupEventId"`
	GroupRequestId int `json:"groupRequestId"`
	GroupEventUserId int `json:"groupEventUserId"`
	ReactionId int `json:"reactionId"`
	IsRead bool `json:"isRead"`
}
