# Decor Management Guide

This guide explains how a hall owner or product owner should create decor packages in the Plan Karo admin panel. The goal is to make the customer booking flow clear: customers choose a decor package, optionally select upgrades, answer customization questions, and see the final decor price before submitting a booking.

## Quick Overview

Decor is built in four layers:

1. **Package**: The main customer-facing offer, such as `Royal Barat Grandeur`.
2. **Included Items**: What is already included in the package, such as stage decor, entrance arch, floral aisle, or backdrop.
3. **Add-ons**: Optional paid upgrades, such as LED wall, floral canopy, cold sparks, or VIP sofa upgrade.
4. **Customizations**: Questions the customer answers, such as color palette, couple initials, or backdrop wording.

Think of it like a menu package: the package is the base deal, included items explain what comes with it, add-ons increase the price, and customizations collect customer preferences.

## Step 1: Open Decor Management

1. Log in to the admin panel as the venue owner.
2. Go to **Decor Management** from the dashboard/sidebar.
3. Select the correct venue from the venue dropdown.
4. Click **Add Decor Package**.

Always confirm the correct venue is selected before creating packages. Packages are attached to one venue only.

## Step 2: Fill Basic Info

Open the **Basic Info** tab and fill the customer-facing package details.

Recommended fields:

- **Package Name**: A polished name, for example `Royal Barat Grandeur`.
- **Base Price**: The price before optional add-ons, for example `175000`.
- **Theme Type**: The event theme, such as `Barat`, `Mehndi`, or `Walima`.
- **Suitable Event**: A short description, such as `Barat and wedding reception`.
- **Status**: Use `Active` when the package should appear on the customer booking page.
- **Cover Image**: Upload a strong package image.
- **Gallery Images**: Add extra images if available.
- **Short Description**: One-line customer summary.
- **Full Description**: More detail about the mood, setup, and styling.

Example:

```text
Package Name: Royal Barat Grandeur
Base Price: 175000
Theme Type: Barat
Suitable Event: Barat, Wedding Reception
Short Description: A premium Barat setup with a royal stage, floral aisle, grand entrance arch, and luxury backdrop.
Full Description: Designed for a formal Barat event with premium florals, layered stage styling, aisle treatment, entrance arch, and warm ambient lighting.
Status: Active
```

## Step 3: Add Included Items

Open the **Included Items** tab. Add each decor section that is included in the base package price.

Use this section to explain value to the customer. These are not optional upgrades; they are part of the selected package.

Recommended fields:

- **Item Name**: The included decor element.
- **Category**: Stage, Floral, Entrance, Lighting, Seating/Table, or Backdrop.
- **Item Image**: Upload an image if available.
- **Included Note**: Explain what the customer gets.
- **Description**: Optional extra detail.
- **Active**: Keep enabled if this item should appear.

Example included items for `Royal Barat Grandeur`:

```text
Item Name: Royal Stage Setup
Category: Stage Decor
Included Note: Main couple stage with premium seating and layered backdrop.

Item Name: Floral Aisle Treatment
Category: Floral Decor
Included Note: Fresh floral aisle styling for the couple entry.

Item Name: Grand Entrance Arch
Category: Entrance Decor
Included Note: Statement entrance arch with florals and warm lights.

Item Name: Premium Reception Backdrop
Category: Backdrop/Photo Booth
Included Note: Photo-ready backdrop included with the package.
```

## Step 4: Add Optional Add-ons

Open the **Add-ons** tab. Add paid upgrades that customers can choose during booking.

Add-ons should be optional and clearly priced. The customer booking total will increase when they select these.

Recommended fields:

- **Add-on Name**: The upgrade name.
- **Category**: Floral, Lighting, Signage, Seating, Photo Booth, or Stage Upgrade.
- **Extra Price**: The additional price in PKR.
- **Add-on Image**: Upload an image if available.
- **Description**: Explain what is upgraded.
- **Active**: Keep enabled if customers should see it.

Example add-ons for `Royal Barat Grandeur`:

```text
Add-on Name: Floral Canopy Walkway
Category: Floral
Extra Price: 45000
Description: Adds a premium floral canopy over the couple entry walkway.

Add-on Name: Cold Sparks Entry
Category: Lighting
Extra Price: 35000
Description: Adds cold spark effects for couple entry moments.

Add-on Name: VIP Sofa Upgrade
Category: Seating
Extra Price: 25000
Description: Upgrades couple and family seating to a VIP sofa setup.
```

## Step 5: Add Customization Questions

Open the **Customization** tab. Add questions the customer should answer during booking.

Use customizations for preferences, not for large paid upgrades. If something changes the price heavily, make it an add-on instead.

There are three option types:

- **Select**: Customer chooses one option from multiple values.
- **Radio**: Customer chooses one option from multiple values, usually shown as quick buttons.
- **Text**: Customer types custom wording, initials, or notes.

Recommended fields:

- **Option Name**: The question title.
- **Option Type**: Select, Radio, or Text.
- **Required**: Turn on if the customer must answer before booking.
- **Values**: Add choices for Select/Radio options.
- **Price Delta**: Add a small price increase if a choice costs more.

Example customization questions:

```text
Option Name: Color Palette
Option Type: Select
Required: Yes
Values:
- Deep Red and Gold | Price Delta: 0
- Ivory and Gold | Price Delta: 0
- Blush Pink and Champagne | Price Delta: 15000

Option Name: Couple Initials
Option Type: Text
Required: No
Example customer answer: A & H
```

## Step 6: Preview and Save

Open the **Preview** tab before saving.

Check:

- Package name is clear and professional.
- Base price is correct.
- Cover image looks good.
- Included items explain what is inside the package.
- Add-ons have realistic prices.
- Required customization questions are truly required.
- Status is `Active` if customers should see the package.

Click **Save Package** when everything looks correct.

## Example: Three Professional Packages

Use these examples when explaining the structure to a product owner.

### 1. Royal Barat Grandeur

```text
Base Price: PKR 175,000
Theme: Barat
Included Items:
- Royal Stage Setup
- Floral Aisle Treatment
- Grand Entrance Arch
- Premium Reception Backdrop

Add-ons:
- Floral Canopy Walkway | PKR 45,000
- Cold Sparks Entry | PKR 35,000
- VIP Sofa Upgrade | PKR 25,000

Customizations:
- Color Palette | Required | Select
- Couple Initials | Optional | Text
```

### 2. Mehndi Garden Luxe

```text
Base Price: PKR 135,000
Theme: Mehndi
Included Items:
- Colorful Mehndi Stage
- Dholki Corner
- Marigold Entrance
- Floor Seating Setup

Add-ons:
- Photo Booth Corner | PKR 30,000
- Floral Jhoola | PKR 40,000
- Fairy Lights Canopy | PKR 22,000

Customizations:
- Theme Colors | Required | Select
- Signage Text | Optional | Text
```

### 3. Walima Modern Elegance

```text
Base Price: PKR 155,000
Theme: Walima
Included Items:
- Minimalist White Stage
- White Floral Runners
- Ambient Lighting
- Reception Backdrop

Add-ons:
- LED Wall | PKR 65,000
- Guest Table Centerpieces | PKR 35,000
- Welcome Signage | PKR 18,000

Customizations:
- Floral Tone | Required | Select
- Backdrop Wording | Optional | Text
```

## Customer Booking Flow

After a package is saved as `Active`, customers see it in the booking flow:

1. Customer selects event details.
2. Customer selects menu package.
3. Customer customizes menu dishes.
4. Customer selects decor or continues without decor.
5. Customer selects add-ons and answers required customization questions.
6. Customer reviews the final price and submits the booking.

The booking history will show the saved decor package, add-ons, customizations, and final decor total.

## Best Practices

- Keep package names premium and easy to understand.
- Use realistic PKR pricing.
- Add at least 3 to 4 included items per package.
- Add 2 to 4 add-ons per package.
- Use required customizations only when the owner must know the answer before planning.
- Use images wherever possible because customers choose decor visually.
- Keep inactive packages for drafts or seasonal packages that should not appear to customers yet.

## Simple Explanation for Product Owner

Use this wording:

```text
Decor Management works like creating a product bundle.

First, we create the main decor package with a base price.
Then, we list what is included in that package.
After that, we add optional paid upgrades.
Finally, we add questions for customer preferences, like color palette or initials.

When customers book a hall, they can choose one package, add upgrades, answer customization questions, and see the updated decor price immediately.
```
