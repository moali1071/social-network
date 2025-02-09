package types

import (
	"database/sql"
	"sync"
)

type Database struct {
	Conn *sql.DB
	Mu   sync.Mutex
}
