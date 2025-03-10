package sqlite

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"path/filepath"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"sync"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/sqlite3"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	_ "github.com/mattn/go-sqlite3"
)

var instance *Types.Database
var once sync.Once

// Init initializes the database connection
func Init() {
	once.Do(func() {
		dbFile := "./social-network.db"
		_, err := os.Stat(dbFile)
		dbExists := !os.IsNotExist(err)

		conn, err := sql.Open("sqlite3", dbFile)
		if err != nil {
			utils.LogFatal("DB", "Error opening the database: %s", err)
			return
		}

		if err := conn.Ping(); err != nil {
			utils.LogFatal("DB", "Error connecting to the database: %s", err)
			return
		}

		if !dbExists {
			utils.LogInfo("DB", "Database file does not exist. Creating a new file and seeding database...")
		}

		utils.LogInfo("DB", "Connected to the database")

		instance = &Types.Database{
			Conn: conn,
		}

		m, err := migrate.New(
			"file://pkg/db/migrations", // Ensure this matches your migration directory
			"sqlite3://"+dbFile,
		)
		if err != nil {
			utils.LogFatal("DB", "Failed to initialize migrations: %s", err)
		}

		// Get the current applied migration version
		version, dirty, err := m.Version()
		if err != nil {
			if err == migrate.ErrNilVersion {
				utils.LogInfo("DB", "No migrations applied yet.")
			} else {
				utils.LogFatal("DB", "Failed to fetch migration version: %s", err)
			}
		} else {
			migrationName := getMigrationName(version)
			utils.LogInfo("DB", "Current migration version: %d", version)
			utils.LogInfo("DB", "Last migration file: %s", migrationName)
			if dirty {
				utils.LogInfo("DB", "Migration state is dirty! Consider fixing it.")
			}
		}

		// Apply migrations
		err = m.Up()
		if err != nil {
			if err == migrate.ErrNoChange {
				utils.LogInfo("DB", "No new migrations to apply.")
			} else {
				utils.LogFatal("DB", "Migration failed: %s", err)
			}
		} else {
			utils.LogInfo("DB", "Migrations applied successfully!")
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
		`INSERT INTO Users (id,firstName,lastName,gender,dateOfBirth,nickname,email,password,profilePicture,bio) VALUES
 (1,'test', 'test', 'Male', '2005-01-01', 'test','test@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://images.rawpixel.com/image_800/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHUyMzMxNjM2LWltYWdlLWt3dnk3dzV3LmpwZw.jpg','Test bio'),
 (2, 'Zahid', 'Allaulddin', 'Male', '1999-07-28','zahidala','zahidalaaudin@gmail.com','$2a$10$eWLZgEL6/qgDjNA6AEI0tOBlwOyYNjetKUlYyufRB/uBLybll6afC','https://xdaforums.com/data/avatars/s/4837/4837581.jpg?1600603599','Zahid bio'),
 (3, 'John', 'Doe', 'Male', '1990-01-01', 'johndoe','john.doe@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/johndoe.jpg','John bio'),
 (4, 'Jane', 'Doe', 'Female', '1992-02-02', 'janedoe','jane.doe@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/janedoe.jpg','Jane bio'),
 (5, 'Alice', 'Smith', 'Female', '1985-03-03', 'alicesmith','alice.smith@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/alicesmith.jpg','Alice bio'),
 (6, 'Bob', 'Johnson', 'Male', '1988-04-04', 'bobjohnson','bob.johnson@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/bobjohnson.jpg','Bob bio'),
 (7, 'Charlie', 'Brown', 'Male', '1995-05-05', 'charliebrown','charlie.brown@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/charliebrown.jpg','Charlie bio'),
 (8, 'David', 'Wilson', 'Male', '1980-06-06', 'davidwilson','david.wilson@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/davidwilson.jpg','David bio'),
 (9, 'Eve', 'Davis', 'Female', '1993-07-07', 'evedavis','eve.davis@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/evedavis.jpg','Eve bio'),
 (10, 'Frank', 'Miller', 'Male', '1982-08-08', 'frankmiller','frank.miller@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/frankmiller.jpg','Frank bio'),
 (11, 'Grace', 'Garcia', 'Female', '1991-09-09', 'gracegarcia','grace.garcia@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/gracegarcia.jpg','Grace bio'),
 (12, 'Hank', 'Martinez', 'Male', '1987-10-10', 'hankmartinez','hank.martinez@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/hankmartinez.jpg','Hank bio'),
 (13, 'Ivy', 'Rodriguez', 'Female', '1994-11-11', 'ivyrodriguez','ivy.rodriguez@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/ivyrodriguez.jpg','Ivy bio'),
 (14, 'Jack', 'Lewis', 'Male', '1983-12-12', 'jacklewis','jack.lewis@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/jacklewis.jpg','Jack bio'),
 (15, 'Karen', 'Walker', 'Female', '1989-01-13', 'karenwalker','karen.walker@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/karenwalker.jpg','Karen bio'),
 (16, 'Leo', 'Hall', 'Male', '1996-02-14', 'leohall','leo.hall@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/leohall.jpg','Leo bio'),
 (17, 'Mia', 'Allen', 'Female', '1984-03-15', 'miaallen','mia.allen@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/miaallen.jpg','Mia bio'),
 (18, 'Nick', 'Young', 'Male', '1997-04-16', 'nickyoung','nick.young@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/nickyoung.jpg','Nick bio'),
 (19, 'Olivia', 'King', 'Female', '1986-05-17', 'oliviaking','olivia.king@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/oliviaking.jpg','Olivia bio'),
 (20, 'Paul', 'Scott', 'Male', '1998-06-18', 'paulscott','paul.scott@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://example.com/paulscott.jpg','Paul bio'),
 (21, 'Quinn', 'Harris', 'Male', '1990-07-19', 'quinnharris', 'quinn.harris@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/quinnharris.jpg', 'Quinn bio'),
 (22, 'Rachel', 'Green', 'Female', '1985-08-20', 'rachelgreen', 'rachel.green@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/rachelgreen.jpg', 'Rachel bio'),
 (23, 'Sam', 'Baker', 'Male', '1993-09-21', 'sambaker', 'sam.baker@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/sambaker.jpg', 'Sam bio'),
 (24, 'Tina', 'Evans', 'Female', '1982-10-22', 'tinaevans', 'tina.evans@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/tinaevans.jpg', 'Tina bio'),
 (25, 'Umar', 'Foster', 'Male', '1994-11-23', 'umarfoster', 'umar.foster@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/umarfoster.jpg', 'Umar bio'),
 (26, 'Victoria', 'Hill', 'Female', '1987-12-24', 'victoriahill', 'victoria.hill@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/victoriahill.jpg', 'Victoria bio'),
 (27, 'William', 'Adams', 'Male', '1981-01-25', 'williamadams', 'william.adams@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/williamadams.jpg', 'William bio'),
 (28, 'Xena', 'Parker', 'Female', '1992-02-26', 'xenaparker', 'xena.parker@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/xenaparker.jpg', 'Xena bio'),
 (29, 'Yusuf', 'Carter', 'Male', '1989-03-27', 'yusufcarter', 'yusuf.carter@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/yusufcarter.jpg', 'Yusuf bio'),
 (30, 'Zara', 'Nelson', 'Female', '1995-04-28', 'zaranelson', 'zara.nelson@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/zaranelson.jpg', 'Zara bio'),
 (31, 'Aaron', 'White', 'Male', '1991-05-29', 'aaronwhite', 'aaron.white@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/aaronwhite.jpg', 'Aaron bio'),
 (32, 'Bella', 'Moore', 'Female', '1986-06-30', 'bellamoore', 'bella.moore@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/bellamoore.jpg', 'Bella bio'),
 (33, 'Caleb', 'Wright', 'Male', '1997-07-31', 'calebwright', 'caleb.wright@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/calebwright.jpg', 'Caleb bio'),
 (34, 'Diana', 'Mitchell', 'Female', '1983-08-01', 'dianamitchell', 'diana.mitchell@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/dianamitchell.jpg', 'Diana bio'),
 (35, 'Ethan', 'Perez', 'Male', '1998-09-02', 'ethanperez', 'ethan.perez@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/ethanperez.jpg', 'Ethan bio'),
 (36, 'Fiona', 'Roberts', 'Female', '1984-10-03', 'fionaroberts', 'fiona.roberts@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/fionaroberts.jpg', 'Fiona bio'),
 (37, 'George', 'Clark', 'Male', '1996-11-04', 'georgeclark', 'george.clark@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/georgeclark.jpg', 'George bio'),
 (38, 'Holly', 'Edwards', 'Female', '1980-12-05', 'hollyedwards', 'holly.edwards@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/hollyedwards.jpg', 'Holly bio'),
 (39, 'Isaac', 'Stewart', 'Male', '1992-01-06', 'isaacstewart', 'isaac.stewart@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/isaacstewart.jpg', 'Isaac bio'),
 (40, 'Jasmine', 'Morris', 'Female', '1985-02-07', 'jasminemorris', 'jasmine.morris@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', 'https://example.com/jasminemorris.jpg', 'Jasmine bio')`,

		`INSERT INTO Follows (followerId, followingId, status) VALUES
 (1, 2, 'Accepted'),
 (1, 3, 'Accepted'),
 (1, 4, 'Accepted'),
 (1, 5, 'Accepted'),
 (1, 6, 'Accepted'),
 (1, 7, 'Accepted'),
 (1, 8, 'Accepted'),
 (1, 9, 'Accepted'),
 (1, 10, 'Accepted'),
 (1, 11, 'Accepted'),
 (1, 12, 'Accepted'),
 (1, 13, 'Accepted'),
 (1, 14, 'Accepted'),
 (1, 15, 'Accepted'),
 (1, 16, 'Accepted'),
 (1, 17, 'Accepted'),
 (1, 18, 'Accepted'),
 (1, 19, 'Accepted'),
 (1, 20, 'Accepted'),
 (1, 21, 'Accepted'),
 (1, 22, 'Accepted'),
 (1, 23, 'Accepted'),
 (1, 24, 'Accepted'),
 (1, 25, 'Accepted'),
 (1, 26, 'Accepted'),
 (1, 27, 'Accepted'),
 (1, 28, 'Accepted'),
 (1, 29, 'Accepted'),
 (1, 30, 'Accepted'),
 (1, 31, 'Accepted'),
 (1, 32, 'Accepted'),
 (1, 33, 'Accepted'),
 (1, 34, 'Accepted'),
 (1, 35, 'Accepted'),
 (1, 36, 'Accepted'),
 (1, 37, 'Accepted'),
 (1, 38, 'Accepted'),
 (1, 39, 'Accepted')`,
	}

	// Insert initial data
	for _, query := range initialData {
		if err := PrepareAndExecute(query); err != nil {
			utils.LogFatal("DB", "Error inserting initial data: %s", err)
			return
		}
	}

	utils.LogInfo("DB", "Database seeded successfully")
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
			utils.LogInfo("DB", "Error closing the database: %s", err)
		}
	}
}

// PrepareAndExecute prepares and executes a query. It returns an error if the query fails.
// May be expanded to return the result of the query in the future.
func PrepareAndExecute(query string, args ...interface{}) error {
	stmt, stmtErr := GetDB().Prepare(query)
	if stmtErr != nil {
		utils.LogInfo("DB", "Error preparing query: %s", stmtErr)
		return stmtErr
	}

	defer stmt.Close()

	_, execErr := stmt.Exec(args...)
	if execErr != nil {
		utils.LogInfo("DB", "Error executing query: %s", execErr)
		return execErr
	}

	return nil
}

// getMigrationName returns the migration file name for a given version
func getMigrationName(version uint) string {
	migrationsDir := "./pkg/db/migrations"
	files, err := os.ReadDir(migrationsDir)
	if err != nil {
		utils.LogFatal("DB", "Failed to read migrations directory: %s", err)
	}

	for _, file := range files {
		if !file.IsDir() && filepath.Ext(file.Name()) == ".sql" {
			var fileVersion uint
			_, err := fmt.Sscanf(file.Name(), "%d_", &fileVersion)
			if err == nil && fileVersion == version {
				return file.Name()
			}
		}
	}

	return "unknown"
}
