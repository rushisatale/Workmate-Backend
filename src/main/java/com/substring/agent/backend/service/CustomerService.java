package com.substring.agent.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.substring.agent.backend.entity.Customer;
import com.substring.agent.backend.repository.CustomerRepository;

import java.util.List;

@Service
public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    // Get all customers
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // Add a new customer
    public Customer addCustomer(Customer customer) {
        return customerRepository.save(customer);
    }

    // Update an existing customer
    public Customer updateCustomer(Long id, Customer updatedData) {
        Customer existing = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));

        existing.setName(updatedData.getName());
        existing.setContactNo(updatedData.getContactNo());
        existing.setEmail(updatedData.getEmail());
        existing.setAddress(updatedData.getAddress());

        return customerRepository.save(existing);
    }

    // Delete a customer
    public void deleteCustomer(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new RuntimeException("Customer not found with id: " + id);
        }
        customerRepository.deleteById(id);
    }

    // Search customers by name, email, or contact no
    public List<Customer> searchCustomers(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return customerRepository.findAll();
        }
        String term = keyword.trim();
        return customerRepository
                .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrContactNoContaining(
                        term, term, term);
    }
    
}
