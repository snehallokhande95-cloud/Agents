# CarWale Tata Punch Test Plan

## Application Overview

CarWale (https://www.carwale.com/) is an Indian car portal. The header has a global "Search" textbox (placeholder "Search") that suggests models. A model page (e.g. Tata Punch) exposes a "Punch Variants" link leading to a "Tata Punch Variant Prices" table. Each variant page has a "<Variant> Specs & Features" navigation to a "Specification" section listing Fuel Type and Engine. The plan reuses the existing POM `CarWalePage` (pages/CarWale/carWalePage.ts): `openTataPunch()`, `openFirstVariant()`, `getSpecifications()` and its locators (`search`, `searchResult`, `variants`, `variantTable`, `specsNavigation`, `specificationHeading`, `fuelValue`, `engineValue`). All scenarios assume a fresh browser context with no cookies, and a default city.

## Test Scenarios

### 1. Search and Model Page

**Seed:** `tests/seed.spec.ts`

#### 1.1. Search suggestion opens the Tata Punch model page

**File:** `tests/carwale/search-model.spec.ts`

**Steps:**
  1. Create `new CarWalePage(page)` and call `openTataPunch()` (navigates to https://www.carwale.com/, types 'Tata Punch' into `search` with pressSequentially, clicks `searchResult`)
    - expect: `search` is visible and holds the value 'Tata Punch'
    - expect: The exact 'Tata Punch' suggestion (`searchResult`) is visible
    - expect: After clicking, the level 1 heading 'Tata Punch' is visible
    - expect: URL contains '/tata-cars/punch/'

#### 1.2. Search box shows no Tata Punch suggestion for a nonsense query

**File:** `tests/carwale/search-no-result.spec.ts`

**Steps:**
  1. Navigate to https://www.carwale.com/ and wait for `carWale.search` to be visible
    - expect: `search` is visible
  2. Type 'zzzzqqqq123' into `search` using pressSequentially
    - expect: `search` value is 'zzzzqqqq123'
    - expect: `searchResult` (exact 'Tata Punch' listitem) has count 0
    - expect: Page remains on the home page

#### 1.3. Search is case-insensitive for Tata Punch

**File:** `tests/carwale/search-case-insensitive.spec.ts`

**Steps:**
  1. Navigate to https://www.carwale.com/ and type 'tata punch' (lowercase) into `search` with pressSequentially
    - expect: `search` value is 'tata punch'
    - expect: A suggestion matching 'Tata Punch' is displayed
  2. Click the 'Tata Punch' suggestion
    - expect: Level 1 heading 'Tata Punch' is visible

### 2. Variants

**Seed:** `tests/seed.spec.ts`

#### 2.1. Variant price table lists variants and opens the first variant

**File:** `tests/carwale/variants-first-variant.spec.ts`

**Steps:**
  1. Call `openTataPunch()`
    - expect: Tata Punch model page is displayed
  2. Call `openFirstVariant()` (clicks `variants`, waits for `variantTable`, clicks the first link in the table)
    - expect: `variantTable` ('Tata Punch Variant Prices') is visible
    - expect: The first variant link has non-empty text
    - expect: The returned variant name is non-empty
    - expect: Heading 'Tata <variantName>' is visible on the variant page

#### 2.2. Variant table contains multiple variants with links

**File:** `tests/carwale/variants-table-content.spec.ts`

**Steps:**
  1. Call `openTataPunch()`, then click `carWale.variants`
    - expect: `variantTable` is visible
  2. Count links inside `variantTable`
    - expect: At least 2 variant links exist
    - expect: Every link has non-empty text

#### 2.3. Browser back from variant page returns to model page

**File:** `tests/carwale/variants-back-navigation.spec.ts`

**Steps:**
  1. Call `openTataPunch()` and `openFirstVariant()`
    - expect: Variant heading is visible
  2. Call `page.goBack()`
    - expect: Tata Punch model page is shown again (level 1 heading 'Tata Punch' visible)
    - expect: `variants` link is still present

### 3. Specifications

**Seed:** `tests/seed.spec.ts`

#### 3.1. First variant shows fuel type and engine specifications

**File:** `tests/carwale/specs-fuel-engine.spec.ts`

**Steps:**
  1. Call `openTataPunch()` and `openFirstVariant()`
    - expect: Variant page is displayed
  2. Call `getSpecifications()` (clicks `specsNavigation`, waits for `specificationHeading`)
    - expect: Heading 'Specification' is visible
    - expect: `fuelValue` and `engineValue` are visible
    - expect: Returned fuel and engine strings are non-empty
  3. Log variant, fuel and engine values
    - expect: Console output contains 'Variant:', 'Fuel Type:' and 'Engine:' lines

#### 3.2. Fuel type value is a known fuel

**File:** `tests/carwale/specs-fuel-valid.spec.ts`

**Steps:**
  1. Call `openTataPunch()`, `openFirstVariant()` and `getSpecifications()`
    - expect: Specifications are returned
  2. Assert the returned `fuel` value
    - expect: `fuel` matches /Petrol|Diesel|CNG|Electric/i

#### 3.3. Engine value includes displacement or power details

**File:** `tests/carwale/specs-engine-valid.spec.ts`

**Steps:**
  1. Call `openTataPunch()`, `openFirstVariant()` and `getSpecifications()`
    - expect: Specifications are returned
  2. Assert the returned `engine` value
    - expect: `engine` contains a number (e.g. displacement in cc or kW)

#### 3.4. Specifications are not available before opening a variant (negative)

**File:** `tests/carwale/specs-without-variant.spec.ts`

**Steps:**
  1. Call `openTataPunch()` only, without calling `openFirstVariant()`
    - expect: Model page is displayed
  2. Check `fuelValue` and `engineValue` visibility
    - expect: Neither locator is visible on the model page before the Specification section is opened
