package com.pfe.production.shared.printcloud.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/**
 * DTO matching the PrintCloud API's JSON payload structure for the
 * multipart form import endpoint (POST /pp/api/import/forms).
 */
public class PrintCloudFormPayload {

    private FormData form;
    private List<ItemData> items;

    public FormData getForm() {
        return form;
    }

    public void setForm(FormData form) {
        this.form = form;
    }

    public List<ItemData> getItems() {
        return items;
    }

    public void setItems(List<ItemData> items) {
        this.items = items;
    }

    // ===== Nested DTOs =====

    public static class FormData {

        @JsonProperty("form_number")
        private String formNumber;

        @JsonProperty("sheet_size")
        private SheetSize sheetSize;

        private Integer copies;

        public String getFormNumber() {
            return formNumber;
        }

        public void setFormNumber(String formNumber) {
            this.formNumber = formNumber;
        }

        public SheetSize getSheetSize() {
            return sheetSize;
        }

        public void setSheetSize(SheetSize sheetSize) {
            this.sheetSize = sheetSize;
        }

        public Integer getCopies() {
            return copies;
        }

        public void setCopies(Integer copies) {
            this.copies = copies;
        }
    }

    public static class SheetSize {
        private Double width;
        private Double height;

        public Double getWidth() {
            return width;
        }

        public void setWidth(Double width) {
            this.width = width;
        }

        public Double getHeight() {
            return height;
        }

        public void setHeight(Double height) {
            this.height = height;
        }
    }

    public static class ItemData {

        @JsonProperty("component_name")
        private String componentName;

        private Dimensions dimensions;
        private Position position;
        private Integer repetition;
        private Integer quantity;
        private String quality;
        private String border;

        @JsonProperty("transformation_matrix")
        private List<Double> transformationMatrix;

        public String getComponentName() {
            return componentName;
        }

        public void setComponentName(String componentName) {
            this.componentName = componentName;
        }

        public Dimensions getDimensions() {
            return dimensions;
        }

        public void setDimensions(Dimensions dimensions) {
            this.dimensions = dimensions;
        }

        public Position getPosition() {
            return position;
        }

        public void setPosition(Position position) {
            this.position = position;
        }

        public Integer getRepetition() {
            return repetition;
        }

        public void setRepetition(Integer repetition) {
            this.repetition = repetition;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public String getQuality() {
            return quality;
        }

        public void setQuality(String quality) {
            this.quality = quality;
        }

        public String getBorder() {
            return border;
        }

        public void setBorder(String border) {
            this.border = border;
        }

        public List<Double> getTransformationMatrix() {
            return transformationMatrix;
        }

        public void setTransformationMatrix(List<Double> transformationMatrix) {
            this.transformationMatrix = transformationMatrix;
        }
    }

    public static class Dimensions {
        private Double width;
        private Double height;

        public Double getWidth() {
            return width;
        }

        public void setWidth(Double width) {
            this.width = width;
        }

        public Double getHeight() {
            return height;
        }

        public void setHeight(Double height) {
            this.height = height;
        }
    }

    public static class Position {
        private Double x;
        private Double y;

        public Double getX() {
            return x;
        }

        public void setX(Double x) {
            this.x = x;
        }

        public Double getY() {
            return y;
        }

        public void setY(Double y) {
            this.y = y;
        }
    }
}

