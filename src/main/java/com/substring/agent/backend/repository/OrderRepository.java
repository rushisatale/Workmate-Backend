
package com.substring.agent.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.substring.agent.backend.entity.Order;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCustomerNameContainingIgnoreCaseOrProductNameContainingIgnoreCase(
            String customerName,
            String productName);

    // Filter by order status
    List<Order> findByOrderStatusIgnoreCase(String orderStatus);
}
