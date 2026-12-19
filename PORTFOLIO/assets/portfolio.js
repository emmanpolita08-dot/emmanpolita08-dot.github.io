(() => {
  const root = document.documentElement;
  const themeButtons = Array.from(document.querySelectorAll('.theme-button'));
  const navLinks = Array.from(document.querySelectorAll('.sidebar-nav a'));
  const navToggle = document.querySelector('.sidebar-toggle');
  const sidebar = navToggle && navToggle.closest('.site-sidebar');
  const pageLabels = {
    projects:'Projects',
    experience:'Experience',
    stack:'Stack',
    certifications:'Certifications',
    blog:'Blog',
    about:'About',
    contact:'Contact'
  };
  const activePage = document.body.dataset.page || 'home';
  const blogViewButtons = Array.from(document.querySelectorAll('[data-blog-view]'));
  const blogPostList = document.querySelector('[data-blog-list]');

  if (blogPostList) {
    blogViewButtons.forEach(button => {
      button.addEventListener('click', () => {
        const view = button.dataset.blogView;
        blogPostList.dataset.view = view;
        blogViewButtons.forEach(item => {
          item.setAttribute('aria-pressed', String(item === button));
        });
      });
    });
  }

  function setNavigationOpen(isOpen) {
    if (!navToggle || !sidebar) {
      return;
    }

    sidebar.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      setNavigationOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.forEach(link => {
      link.addEventListener('click', () => setNavigationOpen(false));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNavigationOpen(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) {
        setNavigationOpen(false);
      }
    }, {passive:true});
  }

  document.body.classList.toggle('home-page', activePage === 'home');
  document.body.classList.toggle('single-page', activePage !== 'home');
  document.body.classList.toggle('experience-page', activePage === 'experience');
  document.querySelectorAll('.project-card').forEach(card => {
    card.hidden = activePage === 'home' && !card.hasAttribute('data-featured');
  });
  navLinks.forEach(link => {
    const target = new URL(link.href, window.location.href).pathname.split('/').pop();
    const currentPage = activePage === 'home' ? 'index.html' : `${activePage}.html`;
    if (target === currentPage) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  if (activePage !== 'home') {
    document.title = `Emmanuel D. Polita – ${pageLabels[activePage]}`;
  }
  window.scrollTo(0, 0);

  function setTheme(theme) {
    if (theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', theme);
    }

    themeButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme));
    });
  }

  themeButtons.forEach(button => {
    button.addEventListener('click', () => {
      setTheme(button.dataset.themeChoice);
      try { localStorage.setItem('portfolio-theme', button.dataset.themeChoice); } catch (error) {}
    });
  });

  // Start from the saved choice, or from the device's light/dark setting.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('portfolio-theme'); } catch (error) {}
  setTheme(savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  const search = document.getElementById('stack-search');
  const filters = Array.from(document.querySelectorAll('.stack-filter'));
  const groups = Array.from(document.querySelectorAll('.stack-category'));
  const empty = document.getElementById('stack-empty');
  let activeFilter = 'all';

  function updateStack() {
    const query = search.value.trim().toLowerCase();
    let visibleCount = 0;

    groups.forEach(group => {
      let groupCount = 0;
      group.querySelectorAll('.stack-tool').forEach(tool => {
        const visible = (activeFilter === 'all' || tool.dataset.category === activeFilter)
          && tool.dataset.name.toLowerCase().includes(query);
        tool.hidden = !visible;
        if (visible) {
          groupCount += 1;
          visibleCount += 1;
        }
      });
      group.hidden = groupCount === 0;
    });

    empty.hidden = visibleCount > 0;
  }

  if (search) {
    filters.forEach(button => {
      button.addEventListener('click', () => {
        activeFilter = button.dataset.filter;
        filters.forEach(filter => {
          const active = filter === button;
          filter.classList.toggle('is-active', active);
          filter.setAttribute('aria-pressed', String(active));
        });
        updateStack();
      });
    });

    search.addEventListener('input', updateStack);
  }

  const experienceFilters = Array.from(document.querySelectorAll('.experience-filter'));
  const experienceCards = Array.from(document.querySelectorAll('.experience-card'));
  const experienceGroups = Array.from(document.querySelectorAll('.experience-year-group'));
  const expandExperienceButton = document.querySelector('.experience-expand');
  let activeExperienceFilter = 'all';

  if (expandExperienceButton) {
    function updateExperienceExpandButton() {
      const visibleCards = experienceCards.filter(card => !card.hidden);
      const allExpanded = visibleCards.length > 0 && visibleCards.every(card => card.open);
      expandExperienceButton.textContent = allExpanded ? 'COLLAPSE ALL' : 'EXPAND ALL';
      expandExperienceButton.setAttribute('aria-expanded', String(allExpanded));
    }

    function updateExperienceTimeline() {
      experienceGroups.forEach(group => {
        const visibleCards = Array.from(group.querySelectorAll('.experience-card')).filter(card => {
          const visible = activeExperienceFilter === 'all' || card.dataset.category === activeExperienceFilter;
          card.hidden = !visible;
          return visible;
        });
        group.hidden = visibleCards.length === 0;
      });
      updateExperienceExpandButton();
    }

    experienceFilters.forEach(button => {
      button.addEventListener('click', () => {
        activeExperienceFilter = button.dataset.experienceFilter;
        experienceFilters.forEach(filter => {
          const active = filter === button;
          filter.classList.toggle('is-active', active);
          filter.setAttribute('aria-pressed', String(active));
        });
        updateExperienceTimeline();
      });
    });

    experienceCards.forEach(card => card.addEventListener('toggle', updateExperienceExpandButton));
    expandExperienceButton.addEventListener('click', () => {
      const visibleCards = experienceCards.filter(card => !card.hidden);
      const shouldExpand = visibleCards.some(card => !card.open);
      visibleCards.forEach(card => {
        card.open = shouldExpand;
      });
      updateExperienceExpandButton();
    });
    updateExperienceTimeline();
  }

  if (activePage === 'home') {
    const contributionChart = document.getElementById('github-heatmap');
    const monthLabels = document.getElementById('github-months');
    const chartCard = document.querySelector('.github-chart-card');
    const contributionSummary = document.getElementById('github-summary');
    const endpoint = 'https://github-contributions-api.jogruber.de/v4/emmanpolita08-dot?y=last';
    const parseContributionDate = value => new Date(`${value}T00:00:00Z`);
    const formatContributionDate = value => parseContributionDate(value).toLocaleDateString(undefined, {
      month:'short',
      day:'numeric',
      year:'numeric',
      timeZone:'UTC'
    });

    fetch(endpoint)
      .then(response => {
        if (!response.ok) {
          throw new Error(`GitHub activity request failed with status ${response.status}.`);
        }
        return response.json();
      })
      .then(data => {
        const contributions = data && data.contributions;
        if (!Array.isArray(contributions) || contributions.length === 0 || !contributions.every(day =>
          typeof day.date === 'string'
          && /^\d{4}-\d{2}-\d{2}$/.test(day.date)
          && Number.isFinite(day.count)
          && day.count >= 0
        )) {
          throw new Error('GitHub activity response did not contain valid daily contribution data.');
        }

        const firstDate = parseContributionDate(contributions[0].date);
        const startOffset = firstDate.getUTCDay();
        const weekCount = Math.ceil((startOffset + contributions.length) / 7);
        chartCard.style.setProperty('--github-weeks', weekCount);
        monthLabels.style.gridTemplateColumns = `repeat(${weekCount},var(--github-cell))`;
        contributionChart.replaceChildren();
        monthLabels.replaceChildren();

        for (let index = 0; index < startOffset; index += 1) {
          const blankDay = document.createElement('span');
          blankDay.className = 'github-day is-empty';
          blankDay.setAttribute('aria-hidden', 'true');
          contributionChart.appendChild(blankDay);
        }

        let lastMonth = -1;
        contributions.forEach((day, index) => {
          const date = parseContributionDate(day.date);
          const position = startOffset + index;
          const week = Math.floor(position / 7);
          if (date.getUTCMonth() !== lastMonth) {
            const month = document.createElement('span');
            month.textContent = date.toLocaleDateString(undefined, {month:'short',timeZone:'UTC'});
            month.style.gridColumnStart = String(week + 1);
            monthLabels.appendChild(month);
            lastMonth = date.getUTCMonth();
          }

          const cell = document.createElement('span');
          const level = Number.isInteger(day.level) ? Math.min(4, Math.max(0, day.level)) : 0;
          const description = `${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatContributionDate(day.date)}`;
          cell.className = 'github-day';
          cell.dataset.level = String(level);
          cell.setAttribute('role', 'gridcell');
          cell.setAttribute('aria-label', description);
          cell.title = description;
          contributionChart.appendChild(cell);
        });

        const dailyTotal = contributions.reduce((sum, day) => sum + day.count, 0);
        const total = data.total && Number.isFinite(data.total.lastYear) ? data.total.lastYear : dailyTotal;
        const bestDay = contributions.reduce((best, day) => day.count > best.count ? day : best, contributions[0]);
        let longestStreak = 0;
        let runningStreak = 0;
        contributions.forEach(day => {
          runningStreak = day.count > 0 ? runningStreak + 1 : 0;
          longestStreak = Math.max(longestStreak, runningStreak);
        });

        const today = new Date();
        const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
        const latestDate = parseContributionDate(contributions[contributions.length - 1].date);
        const latestUtc = Date.UTC(latestDate.getUTCFullYear(), latestDate.getUTCMonth(), latestDate.getUTCDate());
        const daysBehind = Math.floor((todayUtc - latestUtc) / 86400000);
        let currentIndex = daysBehind > 1 ? -1 : contributions.length - 1;
        if (daysBehind === 0 && contributions[currentIndex].count === 0) {
          currentIndex -= 1;
        }
        let currentStreak = 0;
        for (let index = currentIndex; index >= 0 && contributions[index].count > 0; index -= 1) {
          currentStreak += 1;
        }

        document.getElementById('github-total').textContent = total.toLocaleString();
        document.getElementById('github-current-streak').textContent = String(currentStreak);
        document.getElementById('github-longest-streak').textContent = String(longestStreak);
        document.getElementById('github-best-day-count').textContent = String(bestDay.count);
        document.getElementById('github-best-day-date').textContent = bestDay.count > 0
          ? formatContributionDate(bestDay.date)
          : 'no activity yet';
        contributionSummary.textContent = `${total.toLocaleString()} contribution${total === 1 ? '' : 's'} in the last year`;
      })
      .catch(error => {
        console.error('Unable to load GitHub contribution activity.', error);
        contributionSummary.textContent = 'GitHub activity is unavailable right now. Visit the profile to check activity.';
        document.getElementById('github-best-day-date').textContent = 'unavailable';
      });
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-portfolio-preview]').forEach(previewIframe => {
    const resizePreview = () => {
      const previewDocument = previewIframe.contentDocument;
      const previewContent = previewDocument && previewDocument.querySelector('.app-content');
      const designPlane = previewIframe.closest('.canva-design-plane');
      const scrollFrame = previewIframe.closest('.canva-scroll-frame');
      if (!previewDocument || !previewDocument.documentElement || !previewDocument.body || !designPlane || !scrollFrame || !scrollFrame.clientWidth) {
        return;
      }

      if (previewIframe.hasAttribute('data-app-preview') && previewContent) {
        let previewStyles = previewDocument.getElementById('portfolio-preview-overrides');
        if (!previewStyles) {
          previewStyles = previewDocument.createElement('style');
          previewStyles.id = 'portfolio-preview-overrides';
          previewStyles.textContent = 'html,body{height:auto!important;min-height:0!important;overflow:visible!important}body{width:100%!important;min-width:0!important}.app-frame{height:auto!important;min-height:0!important}.workspace{flex:initial!important;min-height:0!important}.app-content{height:auto!important;overflow:visible!important}.mobile-nav{display:none!important}';
          previewDocument.head.appendChild(previewStyles);
        }
      }

      const fixedWidth = parseInt(previewIframe.dataset.previewWidth, 10);
      const viewportWidth = fixedWidth > 0 ? fixedWidth : Math.max(320, Math.min(960, scrollFrame.clientWidth));
      const scale = Math.min(1, scrollFrame.clientWidth / viewportWidth);
      previewIframe.style.width = `${viewportWidth}px`;
      designPlane.style.width = `${scrollFrame.clientWidth}px`;
      const previewHeight = Math.max(
        previewDocument.documentElement.scrollHeight,
        previewDocument.body.scrollHeight,
        previewContent ? previewContent.scrollHeight + 62 : 0
      );
      previewIframe.style.height = `${previewHeight}px`;
      previewIframe.style.transform = `scale(${scale})`;
      previewIframe.style.transformOrigin = 'top left';
      designPlane.style.height = `${previewHeight * scale}px`;
    };

    previewIframe.addEventListener('load', () => {
      resizePreview();
      const previewDocument = previewIframe.contentDocument;
      if (previewIframe.hasAttribute('data-app-preview') && previewDocument && previewDocument.body) {
        new MutationObserver(resizePreview).observe(previewDocument.body, {childList:true,subtree:true});
      }
    });
    window.addEventListener('resize', resizePreview, {passive:true});
  });
  document.querySelectorAll('.canva-scroll-frame').forEach(canvaScrollFrame => {
    const canvaDesignPlane = canvaScrollFrame.querySelector('.canva-design-plane');
    let autoScrollFrame = 0;
    let lastAutoScrollTime = 0;
    const updateCanvaTilt = () => {
      const maxScroll = canvaScrollFrame.scrollHeight - canvaScrollFrame.clientHeight;
      const progress = maxScroll > 0 ? canvaScrollFrame.scrollTop / maxScroll : 0;
      const rotateX = 6 - progress * 12;
      const rotateY = -3 + progress * 6;
      canvaDesignPlane.style.transform = `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };
    const stopAutoScroll = () => {
      if (autoScrollFrame) {
        cancelAnimationFrame(autoScrollFrame);
        autoScrollFrame = 0;
      }
      lastAutoScrollTime = 0;
    };
    const autoScroll = timestamp => {
      if (!lastAutoScrollTime) {
        lastAutoScrollTime = timestamp;
      }
      const elapsed = Math.min(timestamp - lastAutoScrollTime, 50);
      lastAutoScrollTime = timestamp;
      const maxScroll = canvaScrollFrame.scrollHeight - canvaScrollFrame.clientHeight;
      if (canvaScrollFrame.scrollTop >= maxScroll - 1) {
        stopAutoScroll();
        return;
      }
      const scrollSpeed = Math.max(0.045, maxScroll / 18000);
      canvaScrollFrame.scrollTop = Math.min(maxScroll, canvaScrollFrame.scrollTop + elapsed * scrollSpeed);
      updateCanvaTilt();
      autoScrollFrame = requestAnimationFrame(autoScroll);
    };
    const startAutoScroll = () => {
      if (reducedMotion || autoScrollFrame) {
        return;
      }
      const maxScroll = canvaScrollFrame.scrollHeight - canvaScrollFrame.clientHeight;
      if (canvaScrollFrame.scrollTop >= maxScroll - 1) {
        canvaScrollFrame.scrollTop = 0;
        updateCanvaTilt();
      }
      lastAutoScrollTime = 0;
      autoScrollFrame = requestAnimationFrame(autoScroll);
    };

    updateCanvaTilt();
    if (!reducedMotion) {
      canvaScrollFrame.addEventListener('scroll', updateCanvaTilt, {passive:true});
      canvaScrollFrame.addEventListener('pointerenter', startAutoScroll);
      canvaScrollFrame.addEventListener('pointerleave', stopAutoScroll);
    }
  });

  document.addEventListener('keydown', event => {
    const target = event.target;
    const isTyping = target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]');
    if (event.key === '/' && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (search && search.getClientRects().length) {
        search.focus();
      }
    }
  });

  // Copy-to-clipboard buttons (contact page).
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', () => {
      const text = button.dataset.copy;
      const done = () => {
        button.textContent = 'Copied';
        button.classList.add('is-copied');
        setTimeout(() => {
          button.textContent = 'Copy';
          button.classList.remove('is-copied');
        }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(() => {});
      } else {
        const field = document.createElement('textarea');
        field.value = text;
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        field.remove();
        done();
      }
    });
  });

  // Project fan: clicking a side card brings it to the centre.
  document.querySelectorAll('[data-fan]').forEach(fan => {
    const fanCards = Array.from(fan.querySelectorAll('[data-fan-pos]'));
    const isStacked = () => window.matchMedia('(max-width: 760px)').matches;
    fanCards.forEach(card => {
      card.addEventListener('click', event => {
        const position = card.dataset.fanPos;
        if (position === 'center' || isStacked()) {
          return;
        }
        event.preventDefault();
        const order = ['left', 'center', 'right'];
        const shift = position === 'left' ? 1 : -1;
        fanCards.forEach(other => {
          const index = order.indexOf(other.dataset.fanPos);
          other.dataset.fanPos = order[(index + shift + 3) % 3];
        });
      });
    });
  });

  // Fade content in as it scrolls into view. Items in the same list appear one
  // after another; once an item has appeared its reveal state is removed so its
  // own hover transitions work normally again.
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealSelector = [
      '.hm-facts-row > *', '.hm-feature', '.hm-head', '.hm-posts > li', '.hm-fan', '.hm-do > li',
      '.hm-rows > li', '.hm-subhead', '.hm-chips > li', '.hm-certs > .hm-cert', '.hm-dots',
      '.xp-org', '.ct-list > li', '.ct-topics > li', '.pg-h2',
      'body.single-page .project-grid > .project-card', '.blog-post-list > .blog-card',
      'body.single-page #certifications .grid > .card', '.stack-category'
    ].join(',');
    const revealTargets = Array.from(document.querySelectorAll(revealSelector));
    const finishReveal = target => {
      target.removeAttribute('data-reveal');
      target.classList.remove('is-visible');
      target.style.removeProperty('--reveal-delay');
    };
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) {
          return;
        }
        const target = entry.target;
        target.classList.add('is-visible');
        revealObserver.unobserve(target);
        const delay = parseInt(target.style.getPropertyValue('--reveal-delay'), 10) || 0;
        setTimeout(() => finishReveal(target), delay + 800);
      });
    }, {rootMargin: '0px 0px -6% 0px', threshold: 0.06});

    revealTargets.forEach(target => {
      // Leave anything already on screen alone, so nothing flickers on load.
      if (target.getBoundingClientRect().top < window.innerHeight * 0.92) {
        return;
      }
      const siblings = Array.from(target.parentElement.children).filter(el => el.matches(revealSelector));
      const index = Math.max(0, siblings.indexOf(target));
      target.style.setProperty('--reveal-delay', `${Math.min(index, 8) * 70}ms`);
      target.setAttribute('data-reveal', '');
      revealObserver.observe(target);
    });
    root.classList.add('reveal-ready');
  }
})();

/* Mobile app-style bottom tab bar + "More" bottom sheet */
(() => {
  const page = document.body.dataset.page || 'home';
  const toggle = document.querySelector('.sidebar-toggle');
  const sidebar = toggle && toggle.closest('.site-sidebar');
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const tabs = [
    {id:'home', href:'index.html', label:'Home', svg:icon('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>')},
    {id:'projects', href:'projects.html', label:'Projects', svg:icon('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8"/>')},
    {id:'blog', href:'blog.html', label:'Blog', svg:icon('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>')},
    {id:'contact', href:'contact.html', label:'Contact', svg:icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')}
  ];
  const morePages = ['experience', 'stack', 'certifications'];
  const bar = document.createElement('nav');
  bar.className = 'm-tabbar';
  bar.setAttribute('aria-label', 'Quick navigation');
  bar.innerHTML = tabs.map(t =>
    `<a href="${t.href}"${t.id === page ? ' aria-current="page"' : ''}>${t.svg}<span>${t.label}</span></a>`
  ).join('') + `<button type="button" class="m-more"${morePages.includes(page) ? ' data-active' : ''} aria-label="More pages" aria-expanded="false">${icon('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>')}<span>More</span></button>`;
  document.body.appendChild(bar);

  const shade = document.createElement('div');
  shade.className = 'm-shade';
  document.body.appendChild(shade);

  const more = bar.querySelector('.m-more');
  const sync = () => {
    const open = !!sidebar && sidebar.classList.contains('is-open');
    more.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('m-sheet-open', open);
  };
  more.addEventListener('click', () => { if (toggle) toggle.click(); sync(); });
  shade.addEventListener('click', () => { if (sidebar && sidebar.classList.contains('is-open')) toggle.click(); sync(); });
  if (sidebar) new MutationObserver(sync).observe(sidebar, {attributes:true, attributeFilter:['class']});
})();
