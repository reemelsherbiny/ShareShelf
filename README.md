# ShareShelf



**Course:** Electronic Business Development (BINF 503) · Winter 2026
**Instructor:** Dr. Nourhan Hamdi
**Teaching Assistants:** Mr. Nour Gaser, Mr. Omar Alaa, Ms. Mariam Khalid, Mr. Younes Zied, Mr. Mahmoud Hani

## 1. Team



| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Jumana Hatem | 16001457 | T1 | jumanahatem |
| Reem Elsherbiny | 16009072 | T8 | reemelsherbiny |
| Maya Maged | 16001120 | T8 | mayamagedr |
| Julia Bassem | 16001758 | T8 | juliaa7777 |
| Hana El Komy | 16001496 | T1 | elkomyhana144-create |
| Salma El Gedawy | 16004742 | T1 | Salmagedawysg-oss |

## 2. The idea


ShareShelf is a community-based item-sharing web application that connects individuals who want to lend items with people who need to borrow them temporarily. The platform addresses the problem of unnecessary purchases of items that are only occasionally needed, such as drills, ladders, books, and sports equipment. Users can list items they are willing to share, browse available items, submit borrowing requests, and manage lending and returning activities. ShareShelf aims to encourage resource sharing, reduce unnecessary spending, and promote a more sustainable and collaborative community.

## 3. Features

### 3.1 The full product


1. **User Registration and Login:** Allow users to create accounts, log in, and manage their profiles.
2. **Item Listings:** Enable users to offer items for lending by providing details such as descriptions, categories, photos, and availability.
3. **Item Browsing and Searching:** Allow users to browse available items and search or filter them by name and category.
4. **Borrowing Requests:** Allow users to request items for specific borrowing periods.
5. **Request Management:** Allow item owners to accept or reject borrowing requests.
6. **Listing Management:** Allow owners to edit or delete their existing item listings.
7. **Borrowing History:** Allow users to view their previous and current borrowing activities.
8. **Item Return Management:** Allow owners to confirm that borrowed items have been returned.
9. **Ratings and Reviews:** Allow users to rate their borrowing experience and review other users.
10. **Notifications:** Notify users about new borrowing requests, approvals, rejections, and return confirmations.
11. **Messaging:** Allow borrowers and owners to communicate about shared items.
12. **Location-Based Search:** Help users find items available within their nearby communities.
13. **Admin Dashboard:** Allow administrators to manage users, listings, and reported content.


### 3.2 The use cases we will build


| # | Use case | What the user does | What they see | What is stored |
|---|---|---|---|---|

| 1 | Registration and Login | A new user creates an account using their name, email and password, or logs in using their email and password | A success message and access to the home page, or an error message if the details are invalid | A User document stored in MongoDB, with the password securely hashed using bcrypt |
| 2 | Create an item listing | An item owner submits a new listing with the item's name, description, category and availability | A confirmation message and the newly created item in their listings | A new Item document linked to the owner's User ID |
| 3 | Request to borrow an item |A borrower selects an available item, reviews its details, chooses a borrowing period and submits a borrowing request.| A confirmation message showing that the request is pending | A new BorrowRequest document linked to the item and borrower |
| 4 | Manage borrowing requests | The item owner reviews incoming borrowing requests and decides whether to approve or decline them. | The updated request status, either approved or rejected | The BorrowRequest document with its updated status |
| 5 | Manage item listings | An item owner selects one of their existing listings, updates its details, or deletes the item they no longer want to share. | The updated item details or a confirmation message that the item was deleted | The updated or deleted Item document |
| 6 | Confirm item return |An item owner verifies that a borrowed item has been successfully returned. | A confirmation message showing that the request is completed and the item is available again | The BorrowRequest status updated to returned and the Item availability updated to true |

## 4. Who owns what


| Member | Use case |
|---|---|
| Jumana Hatem | 1. Registration and login |
| Hana El Komy | 2. Create an item listing |
| Reem El Sherbiny | 3. Request to borrow an item |
| Salma El Gedawy | 4. Manage borrowing requests |
| Maya Maged | 5. Manage item listings |
| Julia Bassem | 6. Confirm item return |

## 5. Data model


### User

```js
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // stored hashed, never as plain text
});
```


### Item

```js
const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  imageUrl: { type: String },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });
```


### BorrowRequest

```js
const borrowRequestSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Item",
    required: true
  },
  borrower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "returned"],
    default: "pending"
  }
}, { timestamps: true });
```


## 6. Run it locally

### Prerequisites
- Node.js and npm installed.
- A MongoDB Atlas account and connection string.
- Git installed.

### Back end

1. Clone the repository:
   ```bash
   git clone https://github.com/reemelsherbiny/ShareShelf.git
   ```
2. Navigate to the backend folder:
   ```bash
   cd ShareShelf/backend
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file inside the `backend` folder and add the following variables:

   | Variable in `.env` | What it is |
   |---|---|
   | `PORT` | Port used to run the backend server (3000). |
   | `MONGODB_URI` | The connection string of your MongoDB Atlas database. |
   | `JWT_SECRET` | A long random secret used to sign and verify login tokens. |

5. Start the backend server:
   ```bash
   npm start
   ```

   The API runs on [http://localhost:3000](http://localhost:3000).

### Front end

1. Open a second terminal from the project folder.
2. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```

   Open the address displayed in the terminal, usually [http://localhost:5173](http://localhost:5173).

### Important
- Make sure the `.env` file contains valid configuration values.
- Do not commit or upload your `.env` file to GitHub.
- The variable names must match those in `backend/.env.example`.