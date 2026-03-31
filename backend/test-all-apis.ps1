# Comprehensive API Test Script
# Tests all endpoints in the backend

$baseUrl = "http://localhost:5000"

# Load tokens
$adminToken = (Get-Content admin-token.json | ConvertFrom-Json).token
$customerToken = (Get-Content customer-token.json | ConvertFrom-Json).token
$ownerToken = (Get-Content owner-token.json | ConvertFrom-Json).token
$customerId = (Get-Content customer-token.json | ConvertFrom-Json)._id
$ownerId = (Get-Content owner-token.json | ConvertFrom-Json)._id

Write-Host "=== COMPREHENSIVE API TESTING ===" -ForegroundColor Cyan
Write-Host ""

# Test counter
$total = 0
$passed = 0
$failed = 0

function Test-Endpoint {
    param($method, $endpoint, $description, $token = $null, $body = $null)
    
    $global:total++
    Write-Host "[$global:total] Testing: $description" -ForegroundColor Yellow
    
    try {
        $headers = @{"Content-Type" = "application/json"}
        if ($token) {
            $headers["Authorization"] = "Bearer $token"
        }
        
        $params = @{
            Uri = "$baseUrl$endpoint"
            Method = $method
            Headers = $headers
        }
        
        if ($body) {
            $params["Body"] = ($body | ConvertTo-Json -Compress)
        }
        
        $response = Invoke-RestMethod @params -ErrorAction Stop
        Write-Host "  ✓ PASSED" -ForegroundColor Green
        $global:passed++
        return $response
    }
    catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode) {
            Write-Host "  ✗ FAILED (HTTP $statusCode)" -ForegroundColor Red
        } else {
            Write-Host "  ✗ FAILED ($($_.Exception.Message))" -ForegroundColor Red
        }
        $global:failed++
        return $null
    }
}

# 1. HEALTH CHECK
Write-Host "`n=== 1. HEALTH CHECK ===" -ForegroundColor Cyan
Test-Endpoint "GET" "/" "Health check"

# 2. AUTH ROUTES
Write-Host "`n=== 2. AUTH ROUTES ===" -ForegroundColor Cyan
Test-Endpoint "POST" "/api/auth/login" "Login customer" -body @{email="customer@test.com";password="pass123"}
Test-Endpoint "POST" "/api/auth/login" "Login admin" -body @{email="admin@test.com";password="pass123"}

# 3. CATEGORY ROUTES
Write-Host "`n=== 3. CATEGORY ROUTES ===" -ForegroundColor Cyan
Test-Endpoint "GET" "/api/categories" "Get all categories (public)"
$category = Test-Endpoint "POST" "/api/categories" "Create category (admin)" -token $adminToken -body @{name="Pizza";description="Italian pizza";image="https://example.com/pizza.jpg";order=1}
$categoryId = $category._id
Test-Endpoint "GET" "/api/categories/$categoryId" "Get category by ID (public)"
Test-Endpoint "PUT" "/api/categories/$categoryId" "Update category (admin)" -token $adminToken -body @{name="Pizza Updated";description="Updated description"}
Test-Endpoint "GET" "/api/categories/admin/all" "Get all categories admin (admin)" -token $adminToken

# 4. MENU ROUTES
Write-Host "`n=== 4. MENU ROUTES ===" -ForegroundColor Cyan
Test-Endpoint "GET" "/api/menu" "Get all menu items (public)"
if ($categoryId) {
    $menuItem = Test-Endpoint "POST" "/api/menu" "Create menu item (admin)" -token $adminToken -body @{name="Margherita";description="Classic pizza";price=12.99;category=$categoryId;image="https://example.com/margherita.jpg";isAvailable=$true;isVegetarian=$true}
    $menuId = $menuItem._id
    Test-Endpoint "GET" "/api/menu/$menuId" "Get menu item by ID (public)"
    Test-Endpoint "GET" "/api/menu/category/$categoryId" "Get menu items by category (public)"
    Test-Endpoint "PUT" "/api/menu/$menuId" "Update menu item (admin)" -token $adminToken -body @{name="Margherita Updated";price=13.99}
    Test-Endpoint "PATCH" "/api/menu/$menuId/availability" "Toggle menu availability (admin)" -token $adminToken
}

# 5. RESTAURANT ROUTES
Write-Host "`n=== 5. RESTAURANT ROUTES ===" -ForegroundColor Cyan
Test-Endpoint "GET" "/api/restaurants" "Get all restaurants (public)"
$restaurant = Test-Endpoint "POST" "/api/restaurants" "Register restaurant (owner)" -token $ownerToken -body @{name="Test Restaurant";email="restaurant@test.com";phone="5555555555";address="123 Main St";description="Great food";cuisineType="Italian";openingHours="9AM-10PM"}
$restaurantId = $restaurant._id
if ($restaurantId) {
    Test-Endpoint "GET" "/api/restaurants/$restaurantId" "Get restaurant by ID (public)"
    Test-Endpoint "PUT" "/api/restaurants/$restaurantId" "Update restaurant (owner)" -token $ownerToken -body @{description="Updated description"}
    Test-Endpoint "PUT" "/api/restaurants/$restaurantId/status" "Toggle restaurant status (owner)" -token $ownerToken
    Test-Endpoint "PUT" "/api/restaurants/$restaurantId/approve" "Approve restaurant (platform_admin)" -token $adminToken
    Test-Endpoint "GET" "/api/restaurants/$restaurantId/orders" "Get restaurant orders (owner)" -token $ownerToken
    Test-Endpoint "GET" "/api/restaurants/$restaurantId/stats" "Get restaurant stats (owner)" -token $ownerToken
}

# 6. ORDER ROUTES
Write-Host "`n=== 6. ORDER ROUTES ===" -ForegroundColor Cyan
if ($menuId -and $restaurantId) {
    $order = Test-Endpoint "POST" "/api/orders" "Create order (customer)" -token $customerToken -body @{orderItems=@(@{menuItem=$menuId;quantity=2;price=12.99});deliveryAddress=@{addressLine="123 Test St";city="Test City";postalCode="12345"};totalPrice=25.98;restaurant=$restaurantId}
    $orderId = $order._id
    Test-Endpoint "GET" "/api/orders/myorders" "Get my orders (customer)" -token $customerToken
    Test-Endpoint "GET" "/api/orders" "Get all orders (admin)" -token $adminToken
    Test-Endpoint "GET" "/api/orders/status/pending" "Get orders by status (admin)" -token $adminToken
    if ($orderId) {
        Test-Endpoint "GET" "/api/orders/$orderId" "Get order by ID (customer)" -token $customerToken
        Test-Endpoint "PUT" "/api/orders/$orderId/status" "Update order status (admin)" -token $adminToken -body @{status="confirmed"}
    }
}

# 7. RIDER ROUTES
Write-Host "`n=== 7. RIDER ROUTES ===" -ForegroundColor Cyan
Test-Endpoint "GET" "/api/riders" "Get all riders (admin)" -token $adminToken
Test-Endpoint "GET" "/api/riders/available" "Get available riders (admin)" -token $adminToken

# 8. REVIEW ROUTES
Write-Host "`n=== 8. REVIEW ROUTES ===" -ForegroundColor Cyan
if ($restaurantId) {
    Test-Endpoint "GET" "/api/restaurants/$restaurantId/reviews" "Get restaurant reviews (public)"
    $review = Test-Endpoint "POST" "/api/restaurants/$restaurantId/reviews" "Create review (customer)" -token $customerToken -body @{rating=5;comment="Great food!"}
    $reviewId = $review._id
    if ($reviewId) {
        Test-Endpoint "PUT" "/api/reviews/$reviewId" "Update review (customer)" -token $customerToken -body @{rating=4;comment="Updated review"}
        Test-Endpoint "PUT" "/api/reviews/$reviewId/response" "Add review response (owner)" -token $ownerToken -body @{response="Thank you!"}
    }
}

# 9. CLEANUP - DELETE TESTS
Write-Host "`n=== 9. CLEANUP - DELETE TESTS ===" -ForegroundColor Cyan
if ($reviewId) {
    Test-Endpoint "DELETE" "/api/reviews/$reviewId" "Delete review (customer)" -token $customerToken
}
if ($menuId) {
    Test-Endpoint "DELETE" "/api/menu/$menuId" "Delete menu item (admin)" -token $adminToken
}
if ($categoryId) {
    Test-Endpoint "DELETE" "/api/categories/$categoryId" "Delete category (admin)" -token $adminToken
}

# SUMMARY
Write-Host "`n=== TEST SUMMARY ===" -ForegroundColor Cyan
Write-Host "Total Tests: $total" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor Red
$passRate = [math]::Round(($passed / $total) * 100, 2)
Write-Host "Pass Rate: $passRate%" -ForegroundColor $(if ($passRate -ge 80) { "Green" } else { "Yellow" })
