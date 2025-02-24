package sqlite

import (
	"database/sql"
	"log"
	"os"
	Types "social-network/pkg/types"
	"sync"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/sqlite3"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	_ "github.com/mattn/go-sqlite3"
)

var instance *Types.Database
var once sync.Once

//TODO: Replace with Social Network stuff

// Init initializes the database connection
func Init() {
	once.Do(func() {
		dbFile := "./social-network.db"
		_, err := os.Stat(dbFile)
		dbExists := !os.IsNotExist(err)

		conn, err := sql.Open("sqlite3", dbFile)
		if err != nil {
			log.Fatalf("<DB> Error opening the database: %s", err)
			return
		}

		if err := conn.Ping(); err != nil {
			log.Fatalf("<DB> Error connecting to the database: %s", err)
			return
		}

		if !dbExists {
			log.Println("<DB> Database file does not exist. Creating a new file and seeding database...")
		}

		log.Println("<DB> Connected to the database")

		instance = &Types.Database{
			Conn: conn,
		}

		m, err := migrate.New(
			"file://pkg/db/migrations", // Ensure this matches your migration directory
			"sqlite3://"+dbFile,
		)
		if err != nil {
			log.Fatal("<DB> Failed to initialize migrations:", err)
		}

		// Get the current applied migration version
		version, dirty, err := m.Version()
		if err != nil {
			if err == migrate.ErrNilVersion {
				log.Println("<DB> No migrations applied yet.")
			} else {
				log.Fatal("<DB> Failed to fetch migration version:", err)
			}
		} else {
			log.Printf("<DB >Current migration version: %d\n", version)
			if dirty {
				log.Println("<DB> Migration state is dirty! Consider fixing it.")
			}
		}

		// Apply migrations
		err = m.Up()
		if err != nil {
			if err == migrate.ErrNoChange {
				log.Println("<DB> No new migrations to apply.")
			} else {
				log.Fatal("<DB> Migration failed:", err)
			}
		} else {
			log.Println("<DB> Migrations applied successfully!")
		}

		// Seed the database if it was just created
		if !dbExists {
			seedDB()
		}
	})
}

// seedDB seeds the newly created database file with initial data if it does not exist
func seedDB() {
	initialData := []string{
		`INSERT INTO Users (id,firstName,lastName,gender,dateOfBirth,username,email,password,profilePicture,bio) VALUES
 (1,'test', 'test', 'Male', '2005-01-01', 'test','test@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://images.rawpixel.com/image_800/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHUyMzMxNjM2LWltYWdlLWt3dnk3dzV3LmpwZw.jpg','Test bio'),
 (2, 'Zahid', 'Allaulddin', 'Male', '1999-07-28','zahidala','zahidalaaudin@gmail.com','$2a$10$eWLZgEL6/qgDjNA6AEI0tOBlwOyYNjetKUlYyufRB/uBLybll6afC','https://xdaforums.com/data/avatars/s/4837/4837581.jpg?1600603599','Zahid bio')`,
	}

	// Insert initial data
	for _, query := range initialData {
		if err := PrepareAndExecute(query); err != nil {
			log.Println(query)
			log.Fatalf("<DB> Error inserting initial data: %s", err)
			return
		}
	}

	log.Println("<DB> Database seeded successfully")
}

// GetDB returns the database instance
func GetDB() *sql.DB {
	if instance == nil {
		log.Fatal("<DB> Database not initialized. Call Init() first.")
	}
	return instance.Conn
}

// CloseDB closes the database connection
func CloseDB() {
	if instance != nil {
		instance.Mu.Lock()
		defer instance.Mu.Unlock()
		if err := instance.Conn.Close(); err != nil {
			log.Printf("<DB> Error closing the database: %s", err)
		}
	}
}

// PrepareAndExecute prepares and executes a query. It returns an error if the query fails.
// May be expanded to return the result of the query in the future.
func PrepareAndExecute(query string, args ...interface{}) error {
	stmt, stmtErr := GetDB().Prepare(query)
	if stmtErr != nil {
		log.Printf("<DB> Error preparing query: %s", stmtErr)
		return stmtErr
	}

	defer stmt.Close()

	_, execErr := stmt.Exec(args...)
	if execErr != nil {
		log.Printf("<DB> Error executing query: %s", execErr)
		return execErr
	}

	return nil
}
