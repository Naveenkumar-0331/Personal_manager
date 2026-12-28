package com.lifeos.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Serves the web app when a page such as /tasks is opened or refreshed directly. */
@Controller
public class SpaController {

    @GetMapping({
            "/today", "/tasks", "/habits", "/goals", "/health", "/education", "/projects",
            "/reviews", "/rewards", "/finance", "/more", "/more/**", "/login", "/register"
    })
    public String index() {
        return "forward:/index.html";
    }
}
