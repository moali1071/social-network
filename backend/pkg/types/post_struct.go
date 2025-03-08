package types

import "time"

type Post struct {
	ID          int       `json:"id"`
	Title       string    `json:"title"`
	Content     string    `json:"content"`
	AuthorID    int       `json:"authorId"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
	Attachments string    `json:"attachments,omitempty"`
	Privacy     string    `json:"privacy"`
	GroupID     int       `json:"groupId,omitempty"`
}
