import { Builder, By, until } from "selenium-webdriver";
import assert from "assert";

describe("Saucedemo testing", function () {
  let driver;

  before(async function () {
    driver = await new Builder().forBrowser("chrome").build();
    await driver.manage().setTimeouts({ implicit: 10000 });
    await driver.manage().window().maximize();
  });

  beforeEach(async function () {
    this.timeout(30000);
    
    const currentUrl = await driver.getCurrentUrl();
    
    if (currentUrl.includes("inventory.html")) {
      console.log("✓ Already logged in, skipping login");
      return;
    }
    
    console.log("→ Performing login...");
    await driver.get("https://www.saucedemo.com/");
    
    await driver.wait(until.elementLocated(By.id("user-name")), 10000);
    
    const usernameField = await driver.findElement(By.id("user-name"));
    await usernameField.clear();
    await usernameField.sendKeys("standard_user");
    
    const passwordField = await driver.findElement(By.id("password"));
    await passwordField.clear();
    await passwordField.sendKeys("secret_sauce");

    await driver.findElement(By.id("login-button")).click();

    await driver.wait(until.urlContains("inventory.html"), 15000);
    
    await driver.wait(
      until.elementLocated(By.className("product_sort_container")), 
      10000
    );
    
    console.log("✓ Login successful");
  });

  afterEach(async function () {
    console.log("→ Test completed, keeping session");
  });

  after(async function () {
    this.timeout(15000);
    
    try {
      const currentUrl = await driver.getCurrentUrl();
      
      if (currentUrl.includes("inventory.html")) {
        console.log("→ Performing logout...");
        
        const burgerMenu = await driver.findElement(By.id("react-burger-menu-btn"));
        await driver.executeScript("arguments[0].click();", burgerMenu);
        
        await driver.sleep(1000);
        
        const logoutLink = await driver.findElement(By.id("logout_sidebar_link"));
        await driver.executeScript("arguments[0].click();", logoutLink);
        
        await driver.sleep(1000);
        console.log("✓ Logout successful");
      }
    } catch (err) {
      console.warn("⚠ Gagal logout:", err.message);
    } finally {
      if (driver) {
        await driver.quit();
        console.log("✓ Browser closed");
      }
    }
  });

  it("Login ke Saucedemo", async function () {
    const currentUrl = await driver.getCurrentUrl();
    assert(
      currentUrl.includes("inventory.html"),
      "Login gagal — tidak diarahkan ke halaman inventory"
    );
    console.log("✓ Test passed: User is on inventory page");
  });

  it("Sortir produk Z-A", async function () {
    this.timeout(15000);
    
    console.log("→ Selecting Z-A sort option...");

    const sortDropdown = await driver.findElement(By.className("product_sort_container"));

    await sortDropdown.click();
    await driver.sleep(500);

    const optionZA = await driver.findElement(By.css("select.product_sort_container option[value='za']"));
    await optionZA.click();

    await driver.sleep(3000);
    
    console.log("✓ Z-A option clicked");

    const productElements = await driver.findElements(By.className("inventory_item_name"));
    const productNames = [];
    for (let el of productElements) {
      const name = await el.getText();
      productNames.push(name);
    }

    const sortedNames = [...productNames].sort().reverse();

    console.log("Actual product order:", productNames);
    console.log("Expected Z-A order:", sortedNames);

    assert.deepStrictEqual(
      productNames,
      sortedNames,
      "Produk tidak diurutkan dari Z ke A dengan benar"
    );
    
    console.log("✓ Test passed: Products sorted Z-A correctly");
  });
});