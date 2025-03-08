package types

type User struct {
	ID             int    `json:"id"`
	CreatedAt      string `json:"createdAt"`
	UpdatedAt      string `json:"updatedAt"`
	FirstName      string `json:"firstName"`
	LastName       string `json:"lastName"`
	Name           string `json:"name"`
	Gender         string `json:"gender"`
	DateOfBirth    string `json:"dateOfBirth"`
	NickName       string `json:"nickName,omitempty"`
	Email          string `json:"email"`
	Password       string `json:"password"`
	ProfilePicture string `json:"profilePicture,omitempty"`
	IsPublic       string `json:"isPublic"`
	Bio            string `json:"bio,omitempty"`
}
