package types

import "time"

type Reaction struct {
	ID        int       `json:"id"`
	AuthorID  int       `json:"authorId"`
	PostID    int       `json:"postId"`
	CommentID int       `json:"commentId"`
	ChatID    int       `json:"chatId"`
	Reaction  string    `json:"reaction"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}
