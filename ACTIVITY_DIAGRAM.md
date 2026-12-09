# AniLover Activity Diagram

This diagram describes the main activity flow across buyer, seller, verification, admin, and delivery roles.

```mermaid
flowchart TD
    Start([User visits AniLover]) --> HasAccount{Has an account?}

    HasAccount -- No --> SelectSignupRole{Select account role}
    SelectSignupRole -- Buyer --> BuyerSignup[Submit buyer information]
    SelectSignupRole -- Seller --> SellerSignup[Submit seller information and NID]
    BuyerSignup --> CreateAccount[Create or extend account]
    SellerSignup --> CreateAccount
    CreateAccount --> SignupSuccess[Show account-created message]
    SignupSuccess --> Login

    HasAccount -- Yes --> Login[Enter email, password and active role]
    Login --> ValidateLogin{Credentials and role valid?}
    ValidateLogin -- No --> LoginError[Show login error]
    LoginError --> Login
    ValidateLogin -- Yes --> ActiveRole{Active role}

    ActiveRole -- Buyer --> BuyerMarket[Open pet marketplace]
    BuyerMarket --> BrowsePets[Search, filter or view pets]
    BrowsePets --> SelectPet{Select a pet?}
    SelectPet -- No --> BrowsePets
    SelectPet -- Yes --> PetDetails[View pet details]
    PetDetails --> PlaceOrder{Place order?}
    PlaceOrder -- No --> BrowsePets
    PlaceOrder -- Yes --> Checkout[Enter delivery and payment information]
    Checkout --> CreateOrder[Create order and reduce stock]
    CreateOrder --> NotifySeller[Notify only the listing owner]
    NotifySeller --> BuyerOrders[Show order in buyer account]

    ActiveRole -- Seller --> SellerDashboard[Open seller dashboard]
    SellerDashboard --> SellerAction{Choose activity}
    SellerAction -- Create listing --> PublishPet[Add pet details, stock and pickup address]
    PublishPet --> BuyerMarket
    SellerAction -- Review orders --> SellerOrders[View buyer and order details]
    NotifySeller --> SellerOrders

    Start --> CareerApplication[Submit employee application]
    CareerApplication --> ApplicationRole{Application role}
    ApplicationRole -- Delivery --> VerificationQueue[Verification officer reviews application]
    ApplicationRole -- Verification --> AdminQueue[Admin reviews application]
    VerificationQueue --> ReviewDecision{Approved?}
    AdminQueue --> ReviewDecision
    ReviewDecision -- No --> Rejected[Mark application rejected]
    ReviewDecision -- Yes --> EmployeeAccount[Create employee account]

    EmployeeAccount --> EmployeeLogin[Employee signs in]
    EmployeeLogin --> EmployeeRole{Employee role}
    EmployeeRole -- Delivery --> AvailableDeliveries[View available deliveries]
    AvailableDeliveries --> ViewDelivery[Open full pickup and delivery details]
    ViewDelivery --> BookDelivery{Book delivery?}
    BookDelivery -- No --> AvailableDeliveries
    BookDelivery -- Yes --> AssignedDelivery[Atomically assign order to delivery person]
    AssignedDelivery --> ContinueDelivery{Continue delivery?}
    ContinueDelivery -- No --> CancelAssignment[Cancel and release delivery]
    CancelAssignment --> AvailableDeliveries
    ContinueDelivery -- Yes --> PickedUp[Mark picked up]
    PickedUp --> Delivered[Mark delivered]

    EmployeeRole -- Verification --> VerificationQueue
    EmployeeRole -- Admin --> AdminPanel[View applications, users and business data]

    BuyerOrders --> Logout([Logout])
    SellerOrders --> Logout
    Delivered --> Logout
    AdminPanel --> Logout
```

## Account-role rule

One email can have both buyer and seller access. The role selected during sign-in becomes the active role for that session. Employee and administrator access remains separately controlled.

