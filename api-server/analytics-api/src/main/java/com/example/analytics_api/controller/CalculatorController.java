package com.example.analytics_api.controller;

import com.example.analytics_api.grpc.AddRequest;
import com.example.analytics_api.grpc.AddResponse;
import com.example.analytics_api.grpc.CalculatorServiceGrpc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import net.devh.boot.grpc.client.inject.GrpcClient;

@RestController
public class CalculatorController {
    
    @GrpcClient("calculator-service")
    private CalculatorServiceGrpc.CalculatorServiceBlockingStub calculatorStub;
    
    @GetMapping("/add")
    public int add(@RequestParam int num1, @RequestParam int num2) {
        AddRequest request = AddRequest.newBuilder()
                .setNum1(num1)
                .setNum2(num2)
                .build();
                
        AddResponse response = calculatorStub.add(request);
        return response.getResult();
    }
}
