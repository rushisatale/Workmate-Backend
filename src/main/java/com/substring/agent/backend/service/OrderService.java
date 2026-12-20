
package com.substring.agent.backend.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.substring.agent.backend.dto.OrderRequest;
import com.substring.agent.backend.entity.Customer;
import com.substring.agent.backend.entity.Order;
import com.substring.agent.backend.repository.CustomerRepository;
import com.substring.agent.backend.repository.OrderRepository;

import jakarta.transaction.Transactional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    @Autowired
    private CustomerRepository customerRepository;

    // Constructor Injection
    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    // Add Order - Used by AI Chat
    public Order addOrder(
            String customerName,
            String productName,
            Integer quantity,
            LocalDate expectedDelivery) {

        Order order = new Order();

        order.setCustomerName(customerName);
        order.setProductName(productName);
        order.setQuantity(quantity);
        order.setExpectedDelivery(expectedDelivery);

        return addOrder(order);
    }

    // Add Order - Used by Dashboard Form
    public Order addOrder(Order order) {

        if (order.getOrderDate() == null) {
            order.setOrderDate(LocalDate.now());
        }

        if (order.getOrderStatus() == null) {
            order.setOrderStatus("Pending");
        }

        if (order.getCustomerName() == null
                || order.getCustomerName().isBlank()) {
            throw new IllegalArgumentException("Customer name is required");
        }

        if (order.getProductName() == null
                || order.getProductName().isBlank()) {
            throw new IllegalArgumentException("Product name is required");
        }

        if (order.getQuantity() == null || order.getQuantity() <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        return orderRepository.save(order);
    }

    // Get All Orders
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // Get Order By ID
    public Optional<Order> getOrderById(Long orderId) {
        return orderRepository.findById(orderId);
    }

    // Get Total Order Count
    public long getOrderCount() {
        return orderRepository.count();
    }

    // Cancel Order
    public String cancelOrder(Long orderId) {

        Optional<Order> optionalOrder = orderRepository.findById(orderId);

        if (optionalOrder.isEmpty()) {
            return "Order not found with ID: " + orderId;
        }

        Order order = optionalOrder.get();

        order.setOrderStatus("Cancelled");

        orderRepository.save(order);

        return "Order " + orderId + " has been cancelled successfully.";
    }

    public Order completeOrder(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if ("Cancelled".equalsIgnoreCase(order.getOrderStatus())) {
            throw new RuntimeException(
                    "Cancelled orders cannot be completed");
        }

        order.setOrderStatus("Completed");

        return orderRepository.save(order);
    }

    public List<Order> searchOrders(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            return orderRepository.findAll();
        }

        String search = keyword.trim();

        List<Order> results = new ArrayList<>(
                orderRepository
                        .findByCustomerNameContainingIgnoreCaseOrProductNameContainingIgnoreCase(
                                search, search));

        try {
            Long id = Long.parseLong(search);

            orderRepository.findById(id).ifPresent(results::add);

        } catch (NumberFormatException ignored) {
            // Keyword is not a numeric order ID
        }

        Map<Long, Order> uniqueOrders = new LinkedHashMap<>();

        for (Order order : results) {
            uniqueOrders.put(order.getOrderId(), order);
        }

        return new ArrayList<>(uniqueOrders.values());
    }

    public List<Order> getOrdersByStatus(String status) {

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("Order status is required");
        }

        String normalizedStatus = status.trim();

        if (!normalizedStatus.equalsIgnoreCase("Pending")
                && !normalizedStatus.equalsIgnoreCase("Completed")
                && !normalizedStatus.equalsIgnoreCase("Cancelled")) {

            throw new IllegalArgumentException(
                    "Invalid status. Use Pending, Completed or Cancelled");
        }

        return orderRepository.findByOrderStatusIgnoreCase(normalizedStatus);
    }

    // Update Existing Order
    public Optional<Order> updateOrder(Long orderId, Order updatedOrder) {

        Optional<Order> existingOrderOptional = orderRepository.findById(orderId);

        if (existingOrderOptional.isEmpty()) {
            return Optional.empty();
        }

        if (updatedOrder.getCustomerName() == null
                || updatedOrder.getCustomerName().isBlank()) {
            throw new IllegalArgumentException("Customer name is required");
        }

        if (updatedOrder.getProductName() == null
                || updatedOrder.getProductName().isBlank()) {
            throw new IllegalArgumentException("Product name is required");
        }

        if (updatedOrder.getQuantity() == null
                || updatedOrder.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        Order existingOrder = existingOrderOptional.get();

        // Update editable fields only
        existingOrder.setCustomerName(updatedOrder.getCustomerName().trim());
        existingOrder.setProductName(updatedOrder.getProductName().trim());
        existingOrder.setQuantity(updatedOrder.getQuantity());
        existingOrder.setExpectedDelivery(updatedOrder.getExpectedDelivery());

        // Preserve orderId, orderDate and orderStatus
        return Optional.of(orderRepository.save(existingOrder));
    }

    // Delete Order
    public boolean deleteOrder(Long orderId) {

        Optional<Order> existingOrder = orderRepository.findById(orderId);

        if (existingOrder.isEmpty()) {
            return false;
        }

        orderRepository.delete(existingOrder.get());

        return true;
    }

    @Transactional
    public Order createOrderWithCustomer(OrderRequest request) {
        // 1. Validate delivery date is not before order date
        if (request.getExpectedDelivery().isBefore(request.getOrderDate())) {
            throw new IllegalArgumentException("Delivery date cannot be before order date.");
        }

        // 2. Save or update Customer automatically
        Customer customer = customerRepository.findByEmail(request.getEmail().trim())
                .orElse(new Customer());

        customer.setName(request.getCustomerName().trim());
        customer.setContactNo(request.getContactNo().trim());
        customer.setEmail(request.getEmail().trim());
        customer.setAddress(request.getAddress().trim());
        customerRepository.save(customer);

        // 3. Save Order
        Order order = new Order();
        order.setCustomerName(request.getCustomerName().trim());
        order.setProductName(request.getProductName().trim());
        order.setQuantity(request.getQuantity());
        order.setOrderDate(request.getOrderDate());
        order.setExpectedDelivery(request.getExpectedDelivery());
        order.setOrderStatus("Pending");

        return orderRepository.save(order);
    }

}
