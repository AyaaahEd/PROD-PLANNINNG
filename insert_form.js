const formId = "1000049037";
const orderItemId = "IPO_440289";

db = db.getSiblingDB('production_db');

// Insert OrderItem
db.production_order_items.updateOne(
  { itemId: orderItemId },
  {
    $set: {
      itemId: orderItemId,
      poNumber: orderItemId,
      orderNumber: "440289",
      quantity: 400,
      exactQuantity: true,
      errorTolerance: 0,
      thumbnail: {
        path: "/uploads/media__1773917548206.jpg",
        url: "/uploads/media__1773917548206.jpg",
        fileName: orderItemId + "_0001.png"
      },
      steps: [
        { name: "PRINTING", state: "PENDING", order: 1 },
        { name: "CUTTING", state: "PENDING", order: 2 }
      ],
      formIds: [formId],
      state: "WAITING_FOR_MANUFACTURING",
      reprint: false,
      configurationProperties: [
        { type: "Quality", code: "UNCOATED", label: "UNCOATED" },
        { type: "Border", code: "0", label: "0" }
      ],
      customer: { customerId: "TEST", customerName: "Client Test" },
      designId: "1000049037",
      closed: false,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  },
  { upsert: true }
);

// Delete the old dummy form
db.production_forms.deleteOne({ formNumber: "Kader-20260206_10:33-0001" });

// Insert Form
db.production_forms.updateOne(
  { formNumber: formId },
  {
    $set: {
      formNumber: formId,
      thumbnail: {
        path: "/uploads/media__1773917536884.jpg",
        url: "/uploads/media__1773917536884.jpg",
        fileName: formId + "_01.jpg"
      },
      repetition: 44,
      size: { width: 1.95, height: 2.76144, unit: "m" },
      state: "WAITING_FOR_MANUFACTURING",
      reprint: false,
      capacityTime: { printingTime: 92, cuttingTime: 25 },
      steps: [
        { name: "PRINTING", state: "PENDING", order: 1 },
        { name: "CUTTING", state: "PENDING", order: 2 }
      ],
      orderItemIds: [orderItemId, "IPO_440289-X"],
      formOrderItems: [
        // Using two distinct components just to showcase the table as in screenshot
        { orderItemId: orderItemId, componentName: orderItemId, positionX: 65.4865, positionY: 1, width: 0.90048, height: 0.60027 },
        { orderItemId: "IPO_440289-X", componentName: "IPO_440289-X", positionX: 65.4865, positionY: 93.048, width: 0.90048, height: 0.60027 }
      ],
      configurationProperties: [
        { type: "Quality", code: "UNCOATED", label: "UNCOATED" }
      ],
      rollsSize: "M",
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  },
  { upsert: true }
);

// We need an entry for the second order item
db.production_order_items.updateOne(
  { itemId: "IPO_440289-X" },
  {
    $set: {
      itemId: "IPO_440289-X",
      poNumber: "IPO_440289-X",
      orderNumber: "440289",
      quantity: 400,
      exactQuantity: true,
      errorTolerance: 0,
       thumbnail: {
        path: "/uploads/media__1773917548206.jpg",
        url: "/uploads/media__1773917548206.jpg",
        fileName: "IPO_440289-X_0001.png"
      },
      steps: [
        { name: "PRINTING", state: "PENDING", order: 1 },
        { name: "CUTTING", state: "PENDING", order: 2 }
      ],
      formIds: [formId],
      state: "WAITING_FOR_MANUFACTURING",
      reprint: false,
      configurationProperties: [
        { type: "Quality", code: "UNCOATED", label: "UNCOATED" }
      ],
      customer: { customerId: "TEST", customerName: "Client Test" },
      designId: "1000049037",
      closed: false,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  },
  { upsert: true }
);

print("Successfully injected form and order item data from Metaboard XML.");
