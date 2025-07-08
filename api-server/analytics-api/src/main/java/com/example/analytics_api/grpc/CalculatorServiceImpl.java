package com.example.analytics_api.grpc;

import io.grpc.stub.StreamObserver;
import net.devh.boot.grpc.server.service.GrpcService;
import org.springframework.stereotype.Service;

@GrpcService
@Service
public class CalculatorServiceImpl extends CalculatorServiceGrpc.CalculatorServiceImplBase {

    @Override
    public void add(AddRequest request, StreamObserver<AddResponse> responseObserver) {
        int num1 = request.getNum1();
        int num2 = request.getNum2();
        int result = num1 + num2;
        
        AddResponse response = AddResponse.newBuilder()
                .setResult(result)
                .build();
                
        responseObserver.onNext(response);
        responseObserver.onCompleted();
    }
}
