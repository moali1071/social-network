package types

import "time"

type Post struct {
	ID          int       `json:"id"`
	Content     string    `json:"content"`
	AuthorID    int       `json:"authorId"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
	Attachments string    `json:"attachments"`
	Privacy     string    `json:"privacy"`
	GroupID     int       `json:"groupId"`
}
