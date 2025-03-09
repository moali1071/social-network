package types

import (
	"html/template"
	"time"
)

type Comment struct {
	ID          int           `json:"id"`
	PostID      int           `json:"postId"`
	Content     template.HTML `json:"content"`
	AuthorID    int           `json:"authorId"`
	CreatedAt   time.Time     `json:"createdAt"`
	UpdatedAt   time.Time     `json:"updatedAt"`
	Attachments string        `json:"attachments"`
}
