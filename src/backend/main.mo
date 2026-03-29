import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Project Types
  type Project = {
    id : Nat;
    client : Principal;
    title : Text;
    description : Text;
    location : Text;
    budgetRange : (Nat, Nat);
    category : ProjectCategory;
    status : ProjectStatus;
    createdAt : Int;
    updatedAt : Int;
    quotes : [Quote];
    assignedBuilder : ?Principal;
  };

  type ProjectStatus = {
    #open;
    #inProgress;
    #completed;
    #cancelled;
  };

  type ProjectCategory = {
    #renovation;
    #newBuild;
    #interior;
    #exterior;
  };

  // Quote Types
  type Quote = {
    id : Nat;
    projectId : Nat;
    sender : Principal;
    price : Nat;
    estimatedDurationDays : Nat;
    message : Text;
    status : QuoteStatus;
    createdAt : Int;
    responseTime : ?Int;
  };

  type QuoteStatus = {
    #pending;
    #accepted;
    #rejected;
    #expired;
  };

  // User Profile Types
  public type UserRole = AccessControl.UserRole;

  public type UserProfile = {
    name : Text;
    bio : Text;
    location : Text;
    role : UserRole;
    isActive : Bool;
    createdAt : Int;
  };

  // Project Listing Types
  public type ProjectListing = {
    id : Nat;
    title : Text;
    description : Text;
    location : Text;
    budgetRange : (Nat, Nat);
    category : ProjectCategory;
    status : ProjectStatus;
    client : Principal;
    createdAt : Int;
    updatedAt : Int;
    assignedBuilder : ?Principal;
  };

  // Notification Types
  public type AppNotification = {
    id : Nat;
    userId : Principal;
    message : Text;
    notificationType : NotificationType;
    isRead : Bool;
    createdAt : Int;
  };

  public type NotificationType = {
    #newQuoteReceived;
    #quoteAccepted;
    #quoteRejected;
    #projectStatusChanged;
    #newMessage;
  };

  // Conversation Types
  public type ConversationSummary = {
    conversationId : Nat;
    participant : Principal;
    lastMessage : Text;
    lastMessageTime : Int;
    unreadMessages : Nat;
  };

  // Message Types
  public type Message = {
    id : Nat;
    sender : Principal;
    receiver : Principal;
    text : Text;
    timestamp : Int;
    conversationId : Nat;
  };

  public type Conversation = {
    id : Nat;
    participants : (Principal, Principal);
    messages : [Message];
    createdAt : Int;
  };

  // Message Thread Types
  public type MessageThread = {
    conversationId : Nat;
    participants : (Principal, Principal);
    messages : [Message];
  };

  // State Variables
  var nextProjectId = 1;
  var nextQuoteId = 1;
  var nextNotificationId = 1;
  var nextConversationId = 1;
  var nextMessageId = 1;

  // Project State
  let projects = Map.empty<Nat, Project>();

  // Conversation State
  let conversations = Map.empty<Nat, Conversation>();

  // Message State
  let messages = Map.empty<Nat, Message>();

  // Notification State
  let notifications = Map.empty<Nat, AppNotification>();

  // User Profile State
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Authorization State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ─── User Profile Functions ───────────────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can get their profile");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save their profile");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // ─── Project Functions ────────────────────────────────────────────────────

  public shared ({ caller }) func createProject(title : Text, description : Text, location : Text, budgetRange : (Nat, Nat), category : ProjectCategory) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can create projects");
    };
    let project : Project = {
      id = nextProjectId;
      client = caller;
      title;
      description;
      location;
      budgetRange;
      category;
      status = #open;
      createdAt = Time.now();
      updatedAt = Time.now();
      quotes = [];
      assignedBuilder = null;
    };
    projects.add(nextProjectId, project);
    nextProjectId += 1;
    project.id;
  };

  public query func getProject(projectId : Nat) : async (Project, [Quote]) {
    switch (projects.get(projectId)) {
      case (?project) { (project, project.quotes) };
      case (null) { Runtime.trap("Project not found") };
    };
  };

  public shared ({ caller }) func editProject(projectId : Nat, title : Text, description : Text, location : Text, budgetRange : (Nat, Nat), category : ProjectCategory) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can edit projects");
    };
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (project.client != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the project owner or admin can edit this project");
        };
        let updatedProject : Project = {
          id = project.id;
          client = project.client;
          title;
          description;
          location;
          budgetRange;
          category;
          status = project.status;
          createdAt = project.createdAt;
          updatedAt = Time.now();
          quotes = project.quotes;
          assignedBuilder = project.assignedBuilder;
        };
        projects.add(projectId, updatedProject);
      };
    };
  };

  public shared ({ caller }) func deleteProject(projectId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can delete projects");
    };
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (project.client != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the project owner or admin can delete this project");
        };
        projects.remove(projectId);
        sendNotification(project.client, "Your project \"" # project.title # "\" has been deleted.", #projectStatusChanged);
      };
    };
  };

  public shared ({ caller }) func updateProjectStatus(projectId : Nat, status : ProjectStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update project status");
    };
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (project.client != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the project owner or admin can update project status");
        };
        let statusText = switch status {
          case (#open) { "open" };
          case (#inProgress) { "in progress" };
          case (#completed) { "completed" };
          case (#cancelled) { "cancelled" };
        };
        let updatedProject = { project with status; updatedAt = Time.now() };
        projects.add(projectId, updatedProject);
        sendNotification(project.client, "Project status updated to \"" # statusText # "\".", #projectStatusChanged);
      };
    };
  };

  // ─── Quote Functions ──────────────────────────────────────────────────────

  public shared ({ caller }) func submitQuote(projectId : Nat, price : Nat, durationDays : Nat, message : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can submit quotes");
    };
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (project.client == caller) {
          Runtime.trap("Unauthorized: Project owners cannot submit quotes on their own projects");
        };
        if (project.status != #open) {
          Runtime.trap("Cannot submit quote: project is not open");
        };
        let quote : Quote = {
          id = nextQuoteId;
          projectId;
          sender = caller;
          price;
          estimatedDurationDays = durationDays;
          message;
          status = #pending;
          createdAt = Time.now();
          responseTime = null;
        };
        let updatedProject = { project with quotes = project.quotes.concat([quote]) };
        projects.add(projectId, updatedProject);
        sendNotification(project.client, "You have received a new quote for your project.", #newQuoteReceived);
        nextQuoteId += 1;
        quote.id;
      };
    };
  };

  public shared ({ caller }) func respondToQuote(projectId : Nat, quoteId : Nat, accept : Bool) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can respond to quotes");
    };
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (project.client != caller) {
          Runtime.trap("Unauthorized: Only the project owner can accept or reject quotes");
        };
        var quoteSender : ?Principal = null;
        let updatedQuotes = project.quotes.map(func(q : Quote) : Quote {
          if (q.id == quoteId) {
            quoteSender := ?q.sender;
            { q with status = if (accept) { #accepted } else { #rejected }; responseTime = ?Time.now() };
          } else { q };
        });
        var updatedProject = { project with quotes = updatedQuotes; updatedAt = Time.now() };
        if (accept) {
          updatedProject := { updatedProject with assignedBuilder = quoteSender; status = #inProgress };
        };
        projects.add(projectId, updatedProject);
        switch (quoteSender) {
          case (?sender) {
            sendNotification(sender, "Your quote has been " # (if accept { "accepted" } else { "rejected" }) # " by the client.", if accept { #quoteAccepted } else { #quoteRejected });
          };
          case (null) { Runtime.trap("Quote not found") };
        };
      };
    };
  };

  // ─── Project Query Functions ──────────────────────────────────────────────

  public query func getProjectListings() : async [ProjectListing] {
    projects.values().map(func(p : Project) : ProjectListing {
      {
        id = p.id;
        title = p.title;
        description = p.description;
        location = p.location;
        budgetRange = p.budgetRange;
        category = p.category;
        status = p.status;
        client = p.client;
        createdAt = p.createdAt;
        updatedAt = p.updatedAt;
        assignedBuilder = p.assignedBuilder;
      }
    }).toArray();
  };

  public query func filterProjectsByStatus(status : ProjectStatus) : async [ProjectListing] {
    projects.values().filter(func(p : Project) : Bool { p.status == status }).map(func(p : Project) : ProjectListing {
      {
        id = p.id;
        title = p.title;
        description = p.description;
        location = p.location;
        budgetRange = p.budgetRange;
        category = p.category;
        status = p.status;
        client = p.client;
        createdAt = p.createdAt;
        updatedAt = p.updatedAt;
        assignedBuilder = p.assignedBuilder;
      }
    }).toArray();
  };

  public query ({ caller }) func filterProjectsByClient(client : Principal) : async [ProjectListing] {
    if (caller != client and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own projects");
    };
    projects.values().filter(func(p : Project) : Bool { p.client == client }).map(func(p : Project) : ProjectListing {
      {
        id = p.id;
        title = p.title;
        description = p.description;
        location = p.location;
        budgetRange = p.budgetRange;
        category = p.category;
        status = p.status;
        client = p.client;
        createdAt = p.createdAt;
        updatedAt = p.updatedAt;
        assignedBuilder = p.assignedBuilder;
      }
    }).toArray();
  };

  public query ({ caller }) func filterQuotesByStatus(projectId : Nat, status : QuoteStatus) : async [Quote] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can filter quotes");
    };
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (project.client != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the project owner or admin can view all quotes");
        };
        project.quotes.filter(func(q : Quote) : Bool { q.status == status });
      };
    };
  };

  public query ({ caller }) func filterQuotesBySender(sender : Principal) : async [Quote] {
    if (caller != sender and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own quotes");
    };
    var filteredQuotes : [Quote] = [];
    for (project in projects.values()) {
      for (quote in project.quotes.values()) {
        if (quote.sender == sender) {
          filteredQuotes := filteredQuotes.concat([quote]);
        };
      };
    };
    filteredQuotes;
  };

  // ─── Messaging Functions ──────────────────────────────────────────────────

  public shared ({ caller }) func sendMessage(receiver : Principal, text : Text, conversationId : ?Nat) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can send messages");
    };
    let convId = switch (conversationId) {
      case (?id) {
        switch (conversations.get(id)) {
          case (null) { Runtime.trap("Conversation not found") };
          case (?conv) {
            if (conv.participants.0 != caller and conv.participants.1 != caller) {
              Runtime.trap("Unauthorized: You are not a participant in this conversation");
            };
            id;
          };
        };
      };
      case (null) {
        let newConversation : Conversation = {
          id = nextConversationId;
          participants = (caller, receiver);
          messages = [];
          createdAt = Time.now();
        };
        conversations.add(nextConversationId, newConversation);
        nextConversationId += 1;
        newConversation.id;
      };
    };

    let message : Message = {
      id = nextMessageId;
      sender = caller;
      receiver;
      text;
      timestamp = Time.now();
      conversationId = convId;
    };

    switch (conversations.get(convId)) {
      case (?conv) {
        let updatedConversation = { conv with messages = conv.messages.concat([message]) };
        conversations.add(convId, updatedConversation);
      };
      case (null) { Runtime.trap("Conversation not found") };
    };

    messages.add(nextMessageId, message);
    let senderName = switch (userProfiles.get(caller)) {
      case (?p) { p.name };
      case (null) { "A user" };
    };
    sendNotification(receiver, "You have a new message from " # senderName # ".", #newMessage);
    nextMessageId += 1;
    message.id;
  };

  public query ({ caller }) func getConversationSummaries() : async [ConversationSummary] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view conversations");
    };
    var summaries : [ConversationSummary] = [];
    for (conv in conversations.values()) {
      if (conv.participants.0 == caller or conv.participants.1 == caller) {
        let otherParticipant = if (conv.participants.0 == caller) { conv.participants.1 } else { conv.participants.0 };
        let msgArray = conv.messages;
        if (msgArray.size() > 0) {
          let lastMsg = msgArray[msgArray.size() - 1];
          let summary : ConversationSummary = {
            conversationId = conv.id;
            participant = otherParticipant;
            lastMessage = lastMsg.text;
            lastMessageTime = lastMsg.timestamp;
            unreadMessages = 0;
          };
          summaries := summaries.concat([summary]);
        };
      };
    };
    summaries;
  };

  public query ({ caller }) func getMessageThread(conversationId : Nat) : async ?MessageThread {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view message threads");
    };
    switch (conversations.get(conversationId)) {
      case (null) { null };
      case (?conv) {
        if (conv.participants.0 != caller and conv.participants.1 != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You are not a participant in this conversation");
        };
        ?{
          conversationId;
          participants = conv.participants;
          messages = conv.messages;
        };
      };
    };
  };

  // ─── Notification Functions ───────────────────────────────────────────────

  func sendNotification(userId : Principal, message : Text, notificationType : NotificationType) {
    let appNotification : AppNotification = {
      id = nextNotificationId;
      userId;
      message;
      notificationType;
      isRead = false;
      createdAt = Time.now();
    };
    notifications.add(nextNotificationId, appNotification);
    nextNotificationId += 1;
  };

  public query ({ caller }) func getMyNotifications() : async [AppNotification] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view notifications");
    };
    notifications.values().filter(func(n : AppNotification) : Bool { n.userId == caller }).toArray();
  };

  public shared ({ caller }) func markNotificationRead(notificationId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can mark notifications");
    };
    switch (notifications.get(notificationId)) {
      case (null) { Runtime.trap("Notification not found") };
      case (?notif) {
        if (notif.userId != caller) {
          Runtime.trap("Unauthorized: Can only mark your own notifications as read");
        };
        notifications.add(notificationId, { notif with isRead = true });
      };
    };
  };

  // ─── Admin Functions ──────────────────────────────────────────────────────

  public query ({ caller }) func adminGetPlatformStats() : async { totalUsers : Nat; totalProjects : Nat; totalQuotes : Nat } {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view platform statistics");
    };
    var totalQuotes = 0;
    for (project in projects.values()) {
      totalQuotes += project.quotes.size();
    };
    {
      totalUsers = userProfiles.size();
      totalProjects = projects.size();
      totalQuotes;
    };
  };

  public query ({ caller }) func adminGetAllUsers() : async [(Principal, UserProfile)] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.entries().toArray();
  };

  public shared ({ caller }) func adminDeactivateUser(user : Principal) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can deactivate users");
    };
    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User not found") };
      case (?profile) {
        userProfiles.add(user, { profile with isActive = false });
      };
    };
  };

  public shared ({ caller }) func adminActivateUser(user : Principal) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can activate users");
    };
    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User not found") };
      case (?profile) {
        userProfiles.add(user, { profile with isActive = true });
      };
    };
  };

  public query ({ caller }) func adminGetAllProjects() : async [ProjectListing] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all projects");
    };
    projects.values().map(func(p : Project) : ProjectListing {
      {
        id = p.id;
        title = p.title;
        description = p.description;
        location = p.location;
        budgetRange = p.budgetRange;
        category = p.category;
        status = p.status;
        client = p.client;
        createdAt = p.createdAt;
        updatedAt = p.updatedAt;
        assignedBuilder = p.assignedBuilder;
      }
    }).toArray();
  };

  public shared ({ caller }) func adminDeleteProject(projectId : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete projects");
    };
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        projects.remove(projectId);
        sendNotification(project.client, "Your project \"" # project.title # "\" has been removed by an administrator.", #projectStatusChanged);
      };
    };
  };
};
