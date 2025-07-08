package com.example.analytics_api.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DirectCalculatorController {
    
    @GetMapping("/calculate")
    public String calculate(@RequestParam int num1, @RequestParam int num2) {
        int result = num1 + num2;
        return "The sum of " + num1 + " and " + num2 + " is: " + result;
    }
    
    @GetMapping("/")
    public String home() {
        return "Calculator API is running. Use /calculate?num1=x&num2=y to add two numbers.";
    }
}
