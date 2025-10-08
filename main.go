package main

import (
	"context"
	"fmt"
	"os"
	"net/http"

	"go.mongodb.org/mongo-driver/v2/mongo"
  "go.mongodb.org/mongo-driver/v2/mongo/options"
)

func JsonMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		next.ServeHTTP(w, r)
	})
}

var db *mongo.Database

func main() {
	ctx := context.Background()
	db_host := os.Getenv("MONGO_HOST")
	client, err := mongo.Connect(
		options.Client().ApplyURI(
			fmt.Sprintf("mongodb://%s:27017/", db_host),
		),
	)
	if err != nil {
		panic(err)
	}
	defer func() {
		if err := client.Disconnect(ctx); err != nil {
			panic(err)
		}
	}()
	db = client.Database("map")

	api_port := fmt.Sprintf(":%s", os.Getenv("API_PORT"))
	http.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
    http.ServeFile(w, r, "frontend/index.html")
  })
	http.Handle("GET /static/", http.StripPrefix("/static/", http.FileServer(http.Dir("./frontend"))))
	http.Handle("GET /nodes", JsonMiddleware(http.HandlerFunc(GetNodesHandler)))
	http.Handle("POST /nodes", JsonMiddleware(http.HandlerFunc(UpsertNodeHandler)))
	http.Handle("DELETE /nodes", JsonMiddleware(http.HandlerFunc(DeleteNodeHandler)))
	http.Handle("GET /auth", JsonMiddleware(http.HandlerFunc(CheckAuthHandler)))
	fmt.Printf("Listening on port %s\n", api_port)
	err = http.ListenAndServe(api_port, nil)
	if err != nil {
		fmt.Printf("server stopped. Error: %s\n", err)
	}
}
