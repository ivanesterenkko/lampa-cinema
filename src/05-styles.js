    function styles() {
        if (document.getElementById('lampa-cinema-styles')) return;
        var css = /* @cinema-styles */;
        $('head').append('<style id="lampa-cinema-styles">' + css + '</style>');
    }

