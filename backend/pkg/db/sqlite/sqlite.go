package sqlite

import (
	"database/sql"
	"log"
	"os"
	Types "social-network/pkg/types"
	"sync"

	_ "github.com/mattn/go-sqlite3"
)

var instance *Types.Database
var once sync.Once

//TODO: Replace with Social Network stuff

// Init initializes the database connection
func Init() {
	once.Do(func() {
		dbFile := "./forum-v2.db"
		_, err := os.Stat(dbFile)
		dbExists := !os.IsNotExist(err)

		conn, err := sql.Open("sqlite3", "./forum-v2.db")
		if err != nil {
			log.Fatalf("Error opening the database: %s", err)
			return
		}

		if err := conn.Ping(); err != nil {
			log.Fatalf("Error connecting to the database: %s", err)
			return
		}

		log.Println("Connected to the database")

		instance = &Types.Database{
			Conn: conn,
		}

		if !dbExists {
			log.Println("Database file does not exist. Creating a new file and seeding database...")
			seedDB()
		}
	})
}

// seedDB seeds the newly created database file with initial data if it does not exist
func seedDB() {
	createTables := []string{
		`CREATE TABLE Users ( 
			id INTEGER PRIMARY KEY,
			firstName TEXT NOT NULL,
			lastName TEXT NOT NULL,
			gender TEXT NOT NULL,
			age INTEGER NOT NULL,
			username TEXT UNIQUE NOT NULL,    
			email TEXT UNIQUE NOT NULL,
			password TEXT NOT NULL,
			profilePicture TEXT
		);`,

		`CREATE TABLE Sessions (
			id TEXT PRIMARY KEY,
			userId INTEGER NOT NULL,
			data TEXT,
			createdAt DATETIME NOT NULL,
			expiresAt DATETIME NOT NULL,
			FOREIGN KEY (userId) REFERENCES Users(id)
		);`,

		`CREATE TABLE Categories (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL,
			description TEXT,
			icon TEXT
		);`,

		`CREATE TABLE Posts (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT NOT NULL,
			content TEXT NOT NULL,
			authorId INTEGER NOT NULL,
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			attachments TEXT
		);`,

		`CREATE TABLE PostLikes (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			postId INTEGER NOT NULL,
			userId INTEGER NOT NULL,
			isLike INTEGER NOT NULL CHECK (isLike IN (0, 1)),
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
			FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
		);`,

		`CREATE TABLE PostDislikes (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			postId INTEGER NOT NULL,
			userId INTEGER NOT NULL,
			isDisLike INTEGER NOT NULL CHECK (isDisLike IN (0, 1)),
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
			FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
		);`,

		`CREATE TABLE Comments (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			postId INTEGER NOT NULL,
			content TEXT NOT NULL,
			authorId INTEGER NOT NULL,
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			attachments TEXT,
			FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
			FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE
		);`,

		`CREATE TABLE CommentLikes (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			commentId INTEGER NOT NULL,
			userId INTEGER NOT NULL,
			isLike INTEGER NOT NULL CHECK (isLike IN (0, 1)),
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (commentId) REFERENCES comments(id) ON DELETE CASCADE,
			FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
		);`,

		`CREATE TABLE CommentDislikes (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			commentId INTEGER NOT NULL,
			userId INTEGER NOT NULL,
			isDislike INTEGER NOT NULL CHECK (isDislike IN (0, 1)),
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (commentId) REFERENCES comments(id) ON DELETE CASCADE,
			FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
		);`,

		`CREATE TABLE PostCategories (
			postId INTEGER NOT NULL,
			categoryId INTEGER NOT NULL,
			PRIMARY KEY (postId, categoryId),
			FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
			FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
		);`,

		`CREATE TABLE Chats (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			senderId INTEGER NOT NULL,
			receiverId INTEGER NOT NULL,
			message TEXT NOT NULL,
			attachments TEXT,
			isRead INTEGER NOT NULL CHECK (isRead IN (0, 1)),
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (senderId) REFERENCES Users(id) ON DELETE CASCADE,
			FOREIGN KEY (receiverId) REFERENCES Users(id) ON DELETE CASCADE
		);`,

		`CREATE TABLE ChatReactions (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			chatId INTEGER NOT NULL,
			userId INTEGER NOT NULL,
			emoji TEXT NOT NULL,
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (chatId) REFERENCES Chats(id) ON DELETE CASCADE,
			FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE
		);`,
	}

	// Create tables
	for _, query := range createTables {
		if err := PrepareAndExecute(query); err != nil {
			log.Println(query)
			log.Fatalf("Error creating table: %s", err)
			return
		}
	}

	initialData := []string{
		`INSERT INTO Users (id,firstName,lastName,gender,age,username,email,password,profilePicture) VALUES
	 (1,'test', 'test', 'Male', 20, 'test','test@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://images.rawpixel.com/image_800/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHUyMzMxNjM2LWltYWdlLWt3dnk3dzV3LmpwZw.jpg'),
	 (2, 'Zahid', 'Allaulddin', 'Male', 25,'zahidala','zahidalaaudin@gmail.com','$2a$10$eWLZgEL6/qgDjNA6AEI0tOBlwOyYNjetKUlYyufRB/uBLybll6afC','https://xdaforums.com/data/avatars/s/4837/4837581.jpg?1600603599'),
	 (3,'Manal', 'Alamri', 'Female', 28, 'malamri','mal.alamri98@gmail.com','$2a$10$mq1zWJZVCQQqeYRRcx8U5ufTgpK30PgdeTHVme.63T3GN6OBuzpOG','https://iili.io/dW44kLG.jpg'),
	 (4,'mo', 'ali', 'Male', 25, 'moali','mohammedali01071@gmail.com','$2a$10$p/lJoxv3glTrpexHUgoP8u6NiZ6aLBoi2jBrVVxPykuK4YRZeLXrC','https://iili.io/dW44kLG.jpg');`,

		`INSERT INTO Categories (name, description, icon) VALUES ('General', 'Talk about any car here', NULL);`,
		`INSERT INTO Categories (name, description, icon) VALUES ('Introductions', 'Drop in and introduce yourself to the community!', NULL);`,
		`INSERT INTO Categories (name, description, icon) VALUES ('Off-Topic', 'Anything but car talk here.', NULL);`,
		`INSERT INTO Categories (name, description, icon) VALUES ('General Question and Answers', 'This can be used for any question you may have. Also ask questions for manufacturers or models that don''t have a forum.', NULL);`,

		`INSERT INTO Posts (title,content,authorId,createdAt,updatedAt,attachments) VALUES
	 ('[Discussion] What''s your next car / What should I buy','Test post',1,'2024-08-22 16:57:40','2024-08-22 16:57:40',NULL),
	 ('test','test',2,'2024-08-22 16:57:40','2024-08-22 16:57:40',NULL),
	 ('car','vroom',4,'2024-09-09 12:23:22','2024-09-09 12:23:22','');`,

		`INSERT INTO PostCategories (postId,categoryId) VALUES
	 (1,1),
	 (1,2),
	 (2,1),
	 (2,2),
	 (3,2),
	 (3,3);`,

		`INSERT INTO Comments (postId,content,authorId,createdAt,updatedAt,attachments) VALUES
	 (1,'first comment',2,'2024-08-05 08:13:44','2024-08-05 08:13:44',NULL),
	 (1,'test post with images',2,'2024-08-13 18:24:55','2024-08-13 18:24:55','https://iili.io/d11Kt4f.png,https://iili.io/d1GYHtn.jpg'),
	 (2,'hello',2,'2024-12-25 19:02:28','2024-12-25 19:02:28',''),
	 (2,'image test',2,'2024-12-25 19:12:08','2024-12-25 19:12:08','https://iili.io/2eCxmRp.png');`,

		`INSERT INTO PostLikes (postId,userId,isLike,createdAt,updatedAt) VALUES
	 (1,4,1,'2024-09-09 12:43:22','2024-09-09 12:43:22'),
	 (3,4,1,'2024-09-09 12:51:55','2024-09-09 12:51:55'),
	 (2,2,1,'2024-12-25 19:05:54','2024-12-25 19:05:54');`,

		`INSERT INTO PostDislikes (postId,userId,isDisLike,createdAt,updatedAt) VALUES
	 (1,2,1,'2024-12-25 19:06:05','2024-12-25 19:06:05');`,

		`INSERT INTO CommentLikes (commentId,userId,isLike,createdAt,updatedAt) VALUES
	 (2,2,1,'2024-08-22 17:02:26','2024-08-22 17:02:26');`,

		`INSERT INTO CommentDislikes (commentId,userId,isDislike,createdAt,updatedAt) VALUES
	 (1,2,1,'2024-08-22 17:04:13','2024-08-22 17:04:13');`,
	}

	// Insert initial data
	for _, query := range initialData {
		if err := PrepareAndExecute(query); err != nil {
			log.Println(query)
			log.Fatalf("Error inserting initial data: %s", err)
			return
		}
	}

	log.Println("Database seeded successfully")
}

// GetDB returns the database instance
func GetDB() *sql.DB {
	if instance == nil {
		log.Fatal("Database not initialized. Call Init() first.")
	}
	return instance.Conn
}

// CloseDB closes the database connection
func CloseDB() {
	if instance != nil {
		instance.Mu.Lock()
		defer instance.Mu.Unlock()
		if err := instance.Conn.Close(); err != nil {
			log.Printf("Error closing the database: %s", err)
		}
	}
}

// PrepareAndExecute prepares and executes a query. It returns an error if the query fails.
// May be expanded to return the result of the query in the future.
func PrepareAndExecute(query string, args ...interface{}) error {
	stmt, stmtErr := GetDB().Prepare(query)
	if stmtErr != nil {
		log.Printf("Error preparing query: %s", stmtErr)
		return stmtErr
	}

	defer stmt.Close()

	_, execErr := stmt.Exec(args...)
	if execErr != nil {
		log.Printf("Error executing query: %s", execErr)
		return execErr
	}

	return nil
}
