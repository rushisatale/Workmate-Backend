
package com.substring.agent.backend.tools;

import java.time.LocalDate;
import java.util.List;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import com.substring.agent.backend.entity.Order;
import com.substring.agent.backend.service.OrderService;

@Component
public class OrderTools {

    private final OrderService orderService;

    public OrderTools(OrderService orderService) {
        this.orderService = orderService;
    }

    // Add new order
    @Tool(description = "Create a new customer order. Provide customer name, product name, quantity and expected delivery date in YYYY-MM-DD format.")
    public String addOrder(
            String customerName,
            String productName,
            Integer quantity,
            String expectedDelivery) {

        try {
            LocalDate deliveryDate = LocalDate.parse(expectedDelivery);

            Order order = orderService.addOrder(
                    customerName,
                    productName,
                    quantity,
                    deliveryDate);

            return "Order created successfully! "
                    + "Order ID: " + order.getOrderId()
                    + ", Customer: " + order.getCustomerName()
                    + ", Product: " + order.getProductName()
                    + ", Quantity: " + order.getQuantity()
                    + ", Status: " + order.getOrderStatus();

        } catch (Exception e) {
            return "Unable to create order: " + e.getMessage();
        }
    }

    // Get all orders
    @Tool(description = "Retrieve all customer orders from the database. Use this when the user asks to show, list, or display all orders.")
    public String getAllOrders() {

        List<Order> orders = orderService.getAllOrders();

        if (orders == null || orders.isEmpty()) {
            return "There are currently no orders in the database.";
        }

        StringBuilder result = new StringBuilder();
        result.append("Total Orders: ").append(orders.size()).append("\n\n");

        for (Order order : orders) {
            result.append("Order ID: ").append(order.getOrderId())
                    .append("\nCustomer: ").append(order.getCustomerName())
                    .append("\nProduct: ").append(order.getProductName())
                    .append("\nQuantity: ").append(order.getQuantity())
                    .append("\nStatus: ").append(order.getOrderStatus())
                    .append("\nExpected Delivery: ").append(order.getExpectedDelivery())
                    .append("\n--------------------------\n");
        }

        return result.toString();
    }

    // Get order status
    @Tool(description = "Get the status and details of a customer order using its order ID.")
    public String getOrderStatus(Long orderId) {

        return orderService.getOrderById(orderId)
                .map(order -> "Order ID: " + order.getOrderId()
                        + ", Customer: " + order.getCustomerName()
                        + ", Product: " + order.getProductName()
                        + ", Status: " + order.getOrderStatus()
                        + ", Expected Delivery: " + order.getExpectedDelivery())
                .orElse("Order not found: " + orderId);
    }

    // Cancel order
    @Tool(description = "Cancel an existing customer order using its order ID.")
    public String cancelOrder(Long orderId) {

        try {
            return orderService.cancelOrder(orderId);
        } catch (RuntimeException e) {
            return e.getMessage();
        }
    }

    // Get total order count
    @Tool(description = "Get the total number of customer orders stored in the database.")
    public Long getOrderCount() {
        return orderService.getOrderCount();
    }

    // Complete an existing order
    @Tool(description = "Mark an existing customer order as Completed using its order ID. Use this tool ONLY when the user explicitly asks to complete, finish, or mark an order as completed. NEVER cancel an order using this tool.")
    public String completeOrder(Long orderId) {

        try {

            Order order = orderService.completeOrder(orderId);

            return "Order completed successfully! "
                    + "Order ID: " + order.getOrderId()
                    + ", Customer: " + order.getCustomerName()
                    + ", Product: " + order.getProductName()
                    + ", Status: " + order.getOrderStatus();

        } catch (RuntimeException e) {

            return "Unable to complete order: " + e.getMessage();
        }
    }

}
