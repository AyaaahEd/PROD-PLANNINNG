export async function loginUser(data: any) {
    return { id: "1", username: data.username, email: "admin@test.com", roles: ["ROLE_ADMIN"] };
}

export async function registerUser(data: any) {
    return { id: "1", username: data.username, email: "user@test.com", roles: ["ROLE_USER"] };
}

export async function fetchProductById(id: string) {
    return { id, name: "Sample Product", price: 100, description: "A product" };
}

export async function createOrder(data: any) {
    return { id: "1", ...data };
}