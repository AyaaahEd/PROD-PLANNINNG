package com.pfe.production.shared.metaboard.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Routes order items to the appropriate data source based on
 * their ComponentName prefix, as defined by the Mercury Flooring spec.
 *
 * <table>
 * <tr>
 * <th>Prefix</th>
 * <th>Source</th>
 * <th>Action</th>
 * </tr>
 * <tr>
 * <td>IPO_</td>
 * <td>INTEX</td>
 * <td>Internal Production Order</td>
 * </tr>
 * <tr>
 * <td>IKO_</td>
 * <td>INTEX</td>
 * <td>Internal Customer Order</td>
 * </tr>
 * <tr>
 * <td>PCC_</td>
 * <td>Order Service</td>
 * <td>PrintCloud Customer</td>
 * </tr>
 * <tr>
 * <td>PYM_</td>
 * <td>Order Service</td>
 * <td>PYM Customer</td>
 * </tr>
 * <tr>
 * <td>DAM_</td>
 * <td>Metaboard</td>
 * <td>Digital Asset Management</td>
 * </tr>
 * <tr>
 * <td>MAN_</td>
 * <td>Metaboard</td>
 * <td>Manual order</td>
 * </tr>
 * </table>
 */
@Component
public class OrderSourceRouter {

    private static final Logger log = LoggerFactory.getLogger(OrderSourceRouter.class);

    /**
     * Identifies the order source for a given component name.
     */
    public OrderSource resolveSource(String componentName) {
        if (componentName == null || componentName.isBlank()) {
            return OrderSource.UNKNOWN;
        }

        if (componentName.startsWith("IPO_")) {
            return OrderSource.INTEX_PRODUCTION;
        } else if (componentName.startsWith("IKO_")) {
            return OrderSource.INTEX_CUSTOMER;
        } else if (componentName.startsWith("PCC_")) {
            return OrderSource.ORDER_SERVICE_PCC;
        } else if (componentName.startsWith("PYM_")) {
            return OrderSource.ORDER_SERVICE_PYM;
        } else if (componentName.startsWith("DAM_")) {
            return OrderSource.METABOARD_DAM;
        } else if (componentName.startsWith("MAN_")) {
            return OrderSource.METABOARD_MANUAL;
        }

        log.warn("Unknown order source prefix for: {}", componentName);
        return OrderSource.UNKNOWN;
    }

    /**
     * Fetches additional data for an order item based on its source.
     * Currently logs the action — will be wired to real API clients later.
     *
     * @param componentName the order item's component name
     * @return basic order number extracted from the component name
     */
    public String fetchOrderData(String componentName) {
        OrderSource source = resolveSource(componentName);

        switch (source) {
            case INTEX_PRODUCTION -> {
                log.info("INTEX Production Order: {} → would call GetProductionOrder API", componentName);
                return extractOrderNumber(componentName);
            }
            case INTEX_CUSTOMER -> {
                log.info("INTEX Customer Order: {} → would call GetOrder API", componentName);
                return extractOrderNumber(componentName);
            }
            case ORDER_SERVICE_PCC, ORDER_SERVICE_PYM -> {
                log.info("Order Service item: {} → would call Order Service + Configuration Service APIs",
                        componentName);
                return extractOrderNumber(componentName);
            }
            case METABOARD_DAM, METABOARD_MANUAL -> {
                log.info("Metaboard-only item: {} → minimal data from XML", componentName);
                return extractOrderNumber(componentName);
            }
            default -> {
                log.warn("Unknown source for {}, using component name as order number", componentName);
                return componentName;
            }
        }
    }

    /**
     * Extracts the order number from a component name by removing the prefix.
     * e.g. "IPO_235827" → "235827", "PCC_100-3" → "100-3"
     */
    private String extractOrderNumber(String componentName) {
        int underscoreIndex = componentName.indexOf('_');
        if (underscoreIndex >= 0 && underscoreIndex < componentName.length() - 1) {
            return componentName.substring(underscoreIndex + 1);
        }
        return componentName;
    }

    /**
     * Enum representing the different order sources.
     */
    public enum OrderSource {
        INTEX_PRODUCTION, // IPO_ prefix
        INTEX_CUSTOMER, // IKO_ prefix
        ORDER_SERVICE_PCC, // PCC_ prefix
        ORDER_SERVICE_PYM, // PYM_ prefix
        METABOARD_DAM, // DAM_ prefix
        METABOARD_MANUAL, // MAN_ prefix
        UNKNOWN
    }
}

