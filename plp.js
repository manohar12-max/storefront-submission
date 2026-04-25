(function () {
  if (window.__plpLoaded) return;
  window.__plpLoaded = true;

  window.CONSTANT_MINUS_ICON_PLP = '<svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 6h8"/></svg>';
  window.CONSTANT_PLUS_ICON_PLP = '<svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 2v8M2 6h8"/></svg>';

  var plp = {
    state: {
      mounted: false,
      products: [],
      cart: new Map(),
      isOpen: false,
      lastEl: null
    },

    el: {
      grid: "[data-grid-mount]",
      drawer: "[data-drawer-mount]",
      body: "[data-drawer-body]",
      foot: "[data-drawer-foot]",
      count: "[data-cart-count]",
      toggle: "[data-cart-toggle]",
      toast: "[data-toast]",
      title: "[data-shop-title]",
      desc: "[data-shop-subtitle]",
      close: "[data-drawer-close]",
      menuToggle: "[data-menu-toggle]",
      mobileMenu: "[data-mobile-menu]",
      header: ".plpHeader"
    },

    bootstrap: function () {
      if (plp.state.mounted) return;
      
      var data = window.shopifyLiquidValuesPLP;
      if (!data) return;

      plp.state.products = data.products || [];
      plp.state.mounted = true;
      
      var title = document.querySelector(plp.el.title);
      var desc = document.querySelector(plp.el.desc);
      if (title) title.textContent = data.collectionTitle;
      if (desc) desc.textContent = data.collectionSubtitle;

      plp.render.grid();
      plp.render.count();
      plp.bindEvents();
    },

    render: {
      grid: function () {
        var mount = document.querySelector(plp.el.grid);
        if (!mount) return;

        mount.innerHTML = plp.state.products.map(function (p) {
          var price = '<span class="plpCardPrice">' + plp.utils.format(p.price) + '</span>';
          if (p.compareAtPrice) {
            price += '<span class="plpPriceCompare">' + plp.utils.format(p.compareAtPrice) + '</span>';
          }

          var variants = p.variants.map(function (v) {
            return '<option value="' + v.id + '">' + v.name + '</option>';
          }).join("");

          return (
            '<article class="plpCard" data-id="' + p.id + '">' +
              '<div class="plpImage" style="background: ' + p.gradient + '"></div>' +
              '<div class="plpCardBody">' +
                '<div class="plpCardHeader">' +
                  '<h3 class="plpCardName">' + p.name + '</h3>' +
                  '<div class="plpCardPriceGroup">' + price + '</div>' +
                '</div>' +
                '<span class="plpCardCategory">' + p.category + '</span>' +
                '<div class="plpCardActions">' +
                  '<select class="plpVariantSelect">' + variants + '</select>' +
                  '<button class="plpBtnAdd" data-action="add">Add</button>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join("");
      },

      drawer: function () {
        var body = document.querySelector(plp.el.body);
        var foot = document.querySelector(plp.el.foot);
        if (!body || !foot) return;

        if (plp.state.cart.size === 0) {
          body.innerHTML = '<div class="plpDrawerEmpty">Your cart is empty</div>';
          foot.innerHTML = '';
          return;
        }

        var html = "";
        var subtotal = 0;

        plp.state.cart.forEach(function (item, id) {
          var lineTotal = item.product.price * item.quantity;
          subtotal += lineTotal;

          html += (
            '<div class="plpCartItem" data-key="' + id + '">' +
              '<div class="plpCartImg" style="background: ' + item.product.gradient + '"></div>' +
              '<div class="plpCartInfo">' +
                '<h3>' + item.product.name + '</h3>' +
                '<div class="plpCartVariant">' + item.variant.name + '</div>' +
                '<div class="plpCartControls">' +
                  '<div class="plpQtyStepper">' +
                    '<button class="plpQtyBtn" data-action="dec">' + window.CONSTANT_MINUS_ICON_PLP + '</button>' +
                    '<span class="plpQtyVal">' + item.quantity + '</span>' +
                    '<button class="plpQtyBtn" data-action="inc">' + window.CONSTANT_PLUS_ICON_PLP + '</button>' +
                  '</div>' +
                  '<button class="plpCartRemove" data-action="remove">Remove</button>' +
                '</div>' +
              '</div>' +
              '<div class="plpCartItemPrice">' + plp.utils.format(lineTotal) + '</div>' +
            '</div>'
          );
        });

        body.innerHTML = html;
        foot.innerHTML = (
          '<div class="plpSubtotalRow"><span>Subtotal</span><span class="plpSubtotalPrice">' + plp.utils.format(subtotal) + '</span></div>' +
          '<button class="plpBtnCheckout" data-action="checkout">Checkout</button>'
        );
      },

      count: function () {
        var el = document.querySelector(plp.el.count);
        if (!el) return;

        var n = 0;
        plp.state.cart.forEach(function (i) { n += i.quantity; });
        
        if (n > 0) {
          el.textContent = "(" + n + ")";
          el.style.display = "inline";
        } else {
          el.style.display = "none";
        }
      },

      toast: function (msg) {
        var el = document.querySelector(plp.el.toast);
        if (!el) return;
        el.textContent = msg;
        el.classList.add("plpToastActive");
        setTimeout(function () { el.classList.remove("plpToastActive"); }, 3000);
      }
    },

    bindEvents: function () {
      var toggle = document.querySelector(plp.el.toggle);
      if (toggle) toggle.addEventListener("click", plp.handlers.onToggle);

      var grid = document.querySelector(plp.el.grid);
      if (grid) grid.addEventListener("click", plp.handlers.onGridClick);

      var drawer = document.querySelector(plp.el.drawer);
      if (drawer) drawer.addEventListener("click", plp.handlers.onDrawerClick);

      var menuToggle = document.querySelector(plp.el.menuToggle);
      if (menuToggle) menuToggle.addEventListener("click", plp.handlers.onMenuToggle);

      window.addEventListener("keydown", plp.handlers.onKey);
      window.addEventListener("scroll", plp.handlers.onScroll);
    },

    handlers: {
      onToggle: function () {
        plp.utils.toggle(!plp.state.isOpen);
      },

      onGridClick: function (e) {
        var btn = e.target.closest('[data-action="add"]');
        if (!btn) return;

        var card = btn.closest(".plpCard");
        var pId = card.dataset.id;
        var vId = card.querySelector(".plpVariantSelect").value;

        plp.utils.addToCart(pId, vId, btn);
      },

      onDrawerClick: function (e) {
        if (e.target.closest(plp.el.close)) {
          plp.utils.toggle(false);
          return;
        }

        var btn = e.target.closest("[data-action]");
        if (!btn) return;

        var act = btn.dataset.action;
        var item = btn.closest(".plpCartItem");
        var key = item ? item.dataset.key : null;

        if (act === "inc") plp.utils.updateQty(key, 1);
        if (act === "dec") plp.utils.updateQty(key, -1);
        if (act === "remove") plp.utils.updateQty(key, 0);
        if (act === "checkout") plp.render.toast("Redirecting to checkout...");
      },

      onKey: function (e) {
        if (e.key === "Escape" && plp.state.isOpen) plp.utils.toggle(false);
      },

      onMenuToggle: function () {
        var menu = document.querySelector(plp.el.mobileMenu);
        if (menu) {
          menu.classList.toggle("is-active");
        }
      },

      onScroll: function () {
        var header = document.querySelector(plp.el.header);
        if (header) {
          if (window.scrollY > 20) {
            header.classList.add("is-scrolled");
          } else {
            header.classList.remove("is-scrolled");
          }
        }
      }
    },

    utils: {
      addToCart: function (pId, vId, btn) {
        var p = plp.state.products.find(function (x) { return x.id === pId; });
        var v = p.variants.find(function (x) { return x.id === vId; });
        var key = pId + "::" + vId;
        var item = plp.state.cart.get(key);

        if (item) item.quantity += 1;
        else plp.state.cart.set(key, { product: p, variant: v, quantity: 1 });

        plp.render.count();
        plp.render.drawer();
        plp.render.toast("Product added to cart");
        
        btn.textContent = "Added \u2713";
        btn.classList.add("plpAdded");
        setTimeout(function() {
          btn.textContent = "Add";
          btn.classList.remove("plpAdded");
        }, 2000);

        plp.dom.emit("plp:cartUpdated", { key: key });
      },

      updateQty: function (key, n) {
        var item = plp.state.cart.get(key);
        if (!item) return;

        if (n === 0) plp.state.cart.delete(key);
        else {
          item.quantity += n;
          if (item.quantity <= 0) plp.state.cart.delete(key);
        }

        plp.render.count();
        plp.render.drawer();
        plp.dom.emit("plp:cartUpdated", { key: key });
      },

      toggle: function (open) {
        var el = document.querySelector(plp.el.drawer);
        if (!el) return;

        plp.state.isOpen = open;
        el.setAttribute("aria-hidden", !open);
        
        if (open) {
          plp.state.lastEl = document.activeElement;
          setTimeout(function() {
            var c = el.querySelector(plp.el.close + ":not(.plpDrawerOverlay)");
            if (c) c.focus();
          }, 300);
        } else if (plp.state.lastEl) {
          plp.state.lastEl.focus();
        }
      },

      format: function (val) {
        return "\u20B9" + val.toLocaleString();
      }
    },

    dom: {
      emit: function (name, detail) {
        var e = new CustomEvent(name, {
          detail: detail || {},
          bubbles: true
        });
        document.dispatchEvent(e);
      }
    }
  };

  if (document.querySelector(plp.el.grid) && window.shopifyLiquidValuesPLP) {
    plp.bootstrap();
  }

  window.plp = plp;
})();
