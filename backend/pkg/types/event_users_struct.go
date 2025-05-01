package types

type EventUser struct {
	ID             int    `json:"id"`
	FirstName      string `json:"firstName"`
	LastName       string `json:"lastName"`
	Nickname       string `json:"nickname"`
	ProfilePicture string `json:"profilePicture"`
	Status         string `json:"status"`
}