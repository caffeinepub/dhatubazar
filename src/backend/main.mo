import Text "mo:core/Text";
import List "mo:core/List";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product and Order Types
  public type MetalType = {
    #steel;
    #iron;
    #aluminum;
    #copper;
    #brass;
    #zinc;
    #lead;
    #stainless_steel;
  };

  public type ProductForm = {
    #sheet;
    #rod;
    #pipe;
    #coil;
    #wire;
    #bar;
    #plate;
    #angle;
  };

  public type Unit = {
    #kg;
    #ton;
    #piece;
    #meter;
  };

  public type Product = {
    id : Nat;
    nameEn : Text;
    nameHi : Text;
    metalType : MetalType;
    form : ProductForm;
    grade : Text;
    pricePerUnit : Nat;
    unit : Unit;
    availableQuantity : Nat;
    minOrderQuantity : Nat;
    specifications : Text;
    descriptionEn : Text;
    descriptionHi : Text;
    imageUrl : Text;
    isActive : Bool;
  };

  public type OrderStatus = {
    #pending;
    #confirmed;
    #processing;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type PaymentMethod = {
    #cod;
    #bank_transfer;
  };

  public type OrderItem = {
    productId : Nat;
    productName : Text;
    quantity : Nat;
    unitPrice : Nat;
    unit : Unit;
  };

  public type Order = {
    id : Nat;
    customerId : ?Principal;
    customerName : Text;
    customerPhone : Text;
    customerEmail : ?Text;
    deliveryAddress : Text;
    city : Text;
    pincode : Text;
    state : Text;
    deliveryNotes : Text;
    items : [OrderItem];
    totalAmount : Nat;
    paymentMethod : PaymentMethod;
    status : OrderStatus;
    createdAt : Int;
    updatedAt : Int;
    notes : Text;
  };

  // Comparison functions for sorting
  func compareProducts(p1 : Product, p2 : Product) : Order.Order {
    Nat.compare(p1.id, p2.id);
  };

  func compareOrders(o1 : Order, o2 : Order) : Order.Order {
    Nat.compare(o1.id, o2.id);
  };

  // Data storage
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();

  var nextProductId : Nat = 1;
  var nextOrderId : Nat = 1;

  // PRODUCT FUNCTIONS (Admin only for CRUD)

  public shared ({ caller }) func createProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };
    let newProduct = {
      product with
      id = nextProductId;
    };
    products.add(nextProductId, newProduct);
    nextProductId += 1;
  };

  public shared ({ caller }) func updateProduct(id : Nat, product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    if (not products.containsKey(id)) {
      Runtime.trap("Product not found");
    };
    products.add(id, product);
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(id);
  };

  // Public product queries (no auth needed)
  public query func getProduct(id : Nat) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query func listActiveProducts() : async [Product] {
    let activeProducts = products.values().toArray().filter(
      func(p : Product) : Bool { p.isActive }
    );
    activeProducts.sort<Product>(compareProducts);
  };

  public query func filterProducts(metalType : MetalType, form : ProductForm) : async [Product] {
    let filteredProducts = products.values().toArray().filter(
      func(p : Product) : Bool {
        p.isActive and p.metalType == metalType and p.form == form
      }
    );
    filteredProducts.sort<Product>(compareProducts);
  };

  // ORDER FUNCTIONS

  // Public - anyone can place an order
  public shared ({ caller }) func placeOrder(order : Order) : async Nat {
    let newOrder = {
      order with
      id = nextOrderId;
      customerId = if (caller.isAnonymous()) { null } else { ?caller };
      status = #pending;
      createdAt = Time.now();
      updatedAt = Time.now();
    };
    orders.add(nextOrderId, newOrder);
    let orderId = nextOrderId;
    nextOrderId += 1;
    orderId;
  };

  // Public - anyone can view order details (for confirmation page)
  public query func getOrder(id : Nat) : async Order {
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };
  };

  // Admin only - list all orders
  public query ({ caller }) func listOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can list all orders");
    };
    orders.values().toArray().sort<Order>(compareOrders);
  };

  // Admin only - update order status
  public shared ({ caller }) func updateOrderStatus(id : Nat, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = {
          order with
          status;
          updatedAt = Time.now();
        };
        orders.add(id, updatedOrder);
      };
    };
  };

  // Admin only - add notes to order
  public shared ({ caller }) func addOrderNotes(id : Nat, notes : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add order notes");
    };
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = {
          order with
          notes;
          updatedAt = Time.now();
        };
        orders.add(id, updatedOrder);
      };
    };
  };
};
