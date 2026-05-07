package com.pfe.production.domain.orderitem.model;

import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "production_order_items")
public class OrderItem {

    @Id
    private String id;

    @Indexed(unique = true)
    private String itemId; // Order Item Number

    private String poNumber; // Purchase Order number (Metaboard component name, e.g. IPO_235827)
    private String orderNumber;
    private Integer quantity; // How many pieces ordered
    private Boolean exactQuantity; // If false, 6% tolerance: min_qty = ceil(qty × 0.94)
    private Double errorTolerance; // Deviation percentage (from INTEX)
    private FileMeta thumbnail;
    private List<Step> steps;
    private List<String> formIds;
    private OrderItemState state;
    private Boolean reprint;
    private ReprintState reprintState;
    private ReprintStatus reprintStatus; // Guide-specified enum state
    private LocalDateTime promiseAvailableDate;
    private List<ConfigurationProperty> configurationProperties;
    private Customer customer; // Customer ID + name
    private String designId; // Design identifier
    private Boolean closed = false;
    private Boolean deleted = false;

    @CreatedBy
    private String createdBy;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getItemId() {
        return itemId;
    }

    public void setItemId(String itemId) {
        this.itemId = itemId;
    }

    public String getPoNumber() {
        return poNumber;
    }

    public void setPoNumber(String poNumber) {
        this.poNumber = poNumber;
    }

    public String getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(String orderNumber) {
        this.orderNumber = orderNumber;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Boolean getExactQuantity() {
        return exactQuantity;
    }

    public void setExactQuantity(Boolean exactQuantity) {
        this.exactQuantity = exactQuantity;
    }

    public Double getErrorTolerance() {
        return errorTolerance;
    }

    public void setErrorTolerance(Double errorTolerance) {
        this.errorTolerance = errorTolerance;
    }

    public FileMeta getThumbnail() {
        return thumbnail;
    }

    public void setThumbnail(FileMeta thumbnail) {
        this.thumbnail = thumbnail;
    }

    public List<Step> getSteps() {
        return steps;
    }

    public void setSteps(List<Step> steps) {
        this.steps = steps;
    }

    public List<String> getFormIds() {
        return formIds;
    }

    public void setFormIds(List<String> formIds) {
        this.formIds = formIds;
    }

    public OrderItemState getState() {
        return state;
    }

    public void setState(OrderItemState state) {
        this.state = state;
    }

    public Boolean getReprint() {
        return reprint;
    }

    public void setReprint(Boolean reprint) {
        this.reprint = reprint;
    }

    public ReprintState getReprintState() {
        return reprintState;
    }

    public void setReprintState(ReprintState reprintState) {
        this.reprintState = reprintState;
    }

    public ReprintStatus getReprintStatus() {
        return reprintStatus;
    }

    public void setReprintStatus(ReprintStatus reprintStatus) {
        this.reprintStatus = reprintStatus;
    }

    public LocalDateTime getPromiseAvailableDate() {
        return promiseAvailableDate;
    }

    public void setPromiseAvailableDate(LocalDateTime promiseAvailableDate) {
        this.promiseAvailableDate = promiseAvailableDate;
    }

    public List<ConfigurationProperty> getConfigurationProperties() {
        return configurationProperties;
    }

    public void setConfigurationProperties(List<ConfigurationProperty> configurationProperties) {
        this.configurationProperties = configurationProperties;
    }

    public String getCustomerName() {
        return customer != null ? customer.getCustomerName() : null;
    }

    public Customer getCustomer() {
        return customer;
    }

    public void setCustomer(Customer customer) {
        this.customer = customer;
    }

    public String getDesignId() {
        return designId;
    }

    public void setDesignId(String designId) {
        this.designId = designId;
    }

    public Boolean getClosed() {
        return closed;
    }

    public void setClosed(Boolean closed) {
        this.closed = closed;
    }

    public Boolean getDeleted() {
        return deleted;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // ===== Domain Behavior Methods =====

    /**
     * Closes this order item (must be DONE).
     * 
     * @throws IllegalStateException if not in DONE state
     */
    public void close() {
        if (this.state != OrderItemState.DONE) {
            throw new IllegalStateException(
                    "Order item must be DONE to close. Current state: " + state);
        }
        this.closed = true;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Checks if this order item can be closed.
     */
    public boolean canBeClosed() {
        return state == OrderItemState.DONE && !Boolean.TRUE.equals(closed);
    }

    /**
     * Requests a reprint for this order item.
     */
    public void requestReprint(String reason) {
        if (this.reprintState == null) {
            this.reprintState = new ReprintState();
        }
        this.reprintState.setRequested(true);
        this.reprintState.setReason(reason);
        this.reprintState.setRequestedAt(LocalDateTime.now());
        this.reprintStatus = ReprintStatus.NEW;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Calculates the minimum acceptable quantity when exactQuantity is false.
     * Applies a 6% tolerance: min_qty = ceil(qty × 0.94)
     */
    public int calculateMinQuantity() {
        if (quantity == null || quantity <= 0)
            return 0;
        if (Boolean.TRUE.equals(exactQuantity))
            return quantity;
        return (int) Math.ceil(quantity * 0.94);
    }

    // Nested Classes and Enums

    public static class FileMeta {
        private String path;
        private String url;

        public String getPath() {
            return path;
        }

        public void setPath(String path) {
            this.path = path;
        }

        public String getUrl() {
            return url;
        }

        public void setUrl(String url) {
            this.url = url;
        }
    }

    public static class Step {
        private String name;
        private StepState state;
        private LocalDateTime startDate;
        private LocalDateTime endDate;
        private Integer order;

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public StepState getState() {
            return state;
        }

        public void setState(StepState state) {
            this.state = state;
        }

        public LocalDateTime getStartDate() {
            return startDate;
        }

        public void setStartDate(LocalDateTime startDate) {
            this.startDate = startDate;
        }

        public LocalDateTime getEndDate() {
            return endDate;
        }

        public void setEndDate(LocalDateTime endDate) {
            this.endDate = endDate;
        }

        public Integer getOrder() {
            return order;
        }

        public void setOrder(Integer order) {
            this.order = order;
        }
    }

    public static class ReprintState {
        private Boolean requested;
        private Boolean pushed;
        private LocalDateTime requestedAt;
        private String reason;

        public Boolean getRequested() {
            return requested;
        }

        public void setRequested(Boolean requested) {
            this.requested = requested;
        }

        public Boolean getPushed() {
            return pushed;
        }

        public void setPushed(Boolean pushed) {
            this.pushed = pushed;
        }

        public LocalDateTime getRequestedAt() {
            return requestedAt;
        }

        public void setRequestedAt(LocalDateTime requestedAt) {
            this.requestedAt = requestedAt;
        }

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }

    public static class ConfigurationProperty {
        private String type;
        private String code;
        private String label;

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }

        public String getLabel() {
            return label;
        }

        public void setLabel(String label) {
            this.label = label;
        }
    }

    /**
     * Customer information linked to this order item.
     */
    public static class Customer {
        private String customerId;
        private String customerName;

        public String getCustomerId() {
            return customerId;
        }

        public void setCustomerId(String customerId) {
            this.customerId = customerId;
        }

        public String getCustomerName() {
            return customerName;
        }

        public void setCustomerName(String customerName) {
            this.customerName = customerName;
        }
    }

    public enum OrderItemState {
        WAITING_FOR_MANUFACTURING,
        PLANNED,
        IN_PROGRESS,
        DONE
    }

    /**
     * Reprint workflow state as defined in the guide.
     */
    public enum ReprintStatus {
        NEW,
        WAITING_FOR_METABOARD,
        PROCESSED,
        IGNORED
    }

    public enum StepState {
        PENDING,
        IN_PROGRESS,
        COMPLETED,
        SKIPPED
    }
}
