package com.lifeos.dto;

public class SubtaskDto {
    private String id;
    private String title;
    private Boolean completed;
    private Integer position;

    public SubtaskDto() {}

    public SubtaskDto(String id, String title, Boolean completed, Integer position) {
        this.id = id;
        this.title = title;
        this.completed = completed;
        this.position = position;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Boolean getCompleted() { return completed; }
    public void setCompleted(Boolean completed) { this.completed = completed; }

    public Integer getPosition() { return position; }
    public void setPosition(Integer position) { this.position = position; }
}
