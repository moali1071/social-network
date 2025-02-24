package utils

import (
	"fmt"
	"log"
)

func LogFatal(service string, message string, v ...any) {
	log.Fatalf("<%s> %s", service, fmt.Sprintf(message, v...))
}

func LogInfo(service string, message string, v ...any) {
	log.Printf("<%s> %s", service, fmt.Sprintf(message, v...))
}
