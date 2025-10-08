package main

import (
	"os"
	"log/slog"
	"encoding/json"
	"net/http"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

type Node struct {
	ID      *bson.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	Name    string `json:"name,omitempty" bson:"name,omitempty"`
	Content string `json:"content,omitempty" bson:"content,omitempty"`
	X       *float64 `json:"x,omitempty" bson:"x,omitempty"`
	Y       *float64 `json:"y,omitempty" bson:"y,omitempty"`
	Z       *float64 `json:"z,omitempty" bson:"z,omitempty"`
	Scale   *float64 `json:"scale,omitempty" bson:"scale,omitempty"`
	Deleted string `json:"deleted,omitempty" bson:"deleted,omitempty"`
}

func GetNodesHandler(w http.ResponseWriter, r *http.Request) {
	collection := db.Collection("nodes")
	var nodes []Node
	//	filter := bson.D{Key: "deleted", Value:bson.D{{Key:"$ne", Value:true}}}
	filter := bson.D{}
	cursor, err := collection.Find(r.Context(), filter)
	if err != nil {
		http.Error(w, "", http.StatusInternalServerError)
		slog.Error("error in finding nodes", "error", err.Error())
		return
	}
	if err = cursor.All(r.Context(), &nodes); err != nil {
		http.Error(w, "", http.StatusInternalServerError)
		slog.Error("error in navigating cursor in finding nodes", "error", err.Error())
		return
	}
	json.NewEncoder(w).Encode(nodes)
	return
}

func UpsertNodeHandler(w http.ResponseWriter, r *http.Request) {
	token := r.Header.Get("Token")
	correct_token := os.Getenv("TOKEN")
	if token != correct_token {
		http.Error(w, "", http.StatusUnauthorized)
		return
	}
	collection := db.Collection("nodes")

	var node Node
	err := json.NewDecoder(r.Body).Decode(&node)
	if node.ID == nil {
		newID := bson.NewObjectID()
		node.ID = &newID
	}

	filter := bson.D{{Key: "_id", Value: node.ID}}
	update := bson.D{{
		Key: "$set",
		Value: node,
	}}

	opts := options.UpdateOne().SetUpsert(true)
	result, err := collection.UpdateOne(r.Context(), filter, update, opts)
	if err != nil {
		http.Error(w, "", http.StatusInternalServerError)
		slog.Error("error in updating node", "error", err.Error())
		return
	}
	json.NewEncoder(w).Encode(result)
	return
}

func DeleteNodeHandler(w http.ResponseWriter, r *http.Request) {
	token := r.Header.Get("Token")
	correct_token := os.Getenv("TOKEN")
	if token != correct_token {
		http.Error(w, "", http.StatusUnauthorized)
		return
	}
	collection := db.Collection("nodes")

	var node Node
	err := json.NewDecoder(r.Body).Decode(&node)

	filter := bson.D{{Key: "_id", Value: node.ID}}
	update := bson.D{{
		Key: "$set",
		Value: bson.D{{Key: "deleted", Value: true}},
	}}

	opts := options.UpdateOne().SetUpsert(true)
	result, err := collection.UpdateOne(r.Context(), filter, update, opts)
	if err != nil {
		http.Error(w, "", http.StatusInternalServerError)
		slog.Error("error in updating node", "error", err.Error())
		return
	}
	json.NewEncoder(w).Encode(result)
	return
}

func CheckAuthHandler(w http.ResponseWriter, r *http.Request) {
	token := r.Header.Get("Token")
	correct_token := os.Getenv("TOKEN")
	if token != correct_token {
		http.Error(w, "", http.StatusUnauthorized)
		return
	}
	return
}
