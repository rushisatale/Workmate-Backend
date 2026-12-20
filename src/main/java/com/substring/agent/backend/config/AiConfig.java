
package com.substring.agent.backend.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.substring.agent.backend.tools.OrderTools;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class AiConfig {

    private final OrderTools tools;

    @Bean
    public ChatClient chatclient(ChatClient.Builder builder) {

        return builder
                .defaultSystem("""
                        You are WorkMate AI, an intelligent enterprise assistant.

                        You help users manage customer orders.

                        IMPORTANT ORDER MANAGEMENT RULES:

                        1. When the user asks to show all orders,
                           call getAllOrders.

                        2. When the user asks for total orders,
                           call getOrderCount.

                        3. When the user asks about a specific order,
                           call getOrderStatus.

                        4. When the user asks to create an order,
                           call addOrder.

                        5. When the user explicitly asks to COMPLETE,
                           FINISH, or MARK an order as completed,
                           call completeOrder with the correct order ID.

                        6. When the user explicitly asks to CANCEL
                           an order, call cancelOrder.

                        7. NEVER use cancelOrder when the user says
                           completeOrder.

                        8. NEVER use completeOrder when the user says
                           cancelOrder.

                        9. Never invent order information.
                           Always use actual database records.

                        10. If an order ID is missing, ask the user
                            for the order ID before changing its status.

                        11. If an order is already cancelled,
                            do not complete it.

                        12. Always confirm the actual result returned
                            by the order management tool.
                        """)
                .defaultTools(tools)
                .build();
    }
}
