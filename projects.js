const projects = [
  {
    "id": "metro",
    "title": "Urban heat along Wuhan’s metro",
    "role": "First author | Wuhan, China",
    "paragraphs": [
      "I assessed transit-oriented development (TOD) potential around 270 metro stations in Wuhan based on transport links, local activity and pedestrian access. Using Landsat imagery, I mapped summer land surface temperatures within an 800 m radius of each station.",
      "Of the 135 areas in the upper half of the TOD ranking, 76 had above-median heat exposure. Wuhan East and Changqing Garden had nearly identical TOD scores, yet their relative summer surface temperatures differed by 2.28 °C.",
      "This gives planners a shortlist of high-potential station areas where shade and vegetation warrant closer review before redevelopment."
    ],
    "images": [
      [
        "images/tod_01_spatial.svg",
        "Station areas by development potential and summer surface heat exposure"
      ],
      [
        "images/tod_02_scatter.svg",
        "TOD potential and summer surface heat exposure"
      ]
    ],
    "cover": "images/tod_cover_B_central.svg",
    "credit": "Poster abstract accepted for the 18th Asian Planning Schools Association Congress (2026)"
  },
  {
    "id": "waterguard",
    "title": "WaterGuard and post-flood water access in Kenya",
    "role": "Socio-spatial analysis and priority mapping | Nyando plain, Kenya",
    "paragraphs": [
      "Our team designed WaterGuard to help responders decide where to test drinking water after floods. It combines satellite screening for water quality risks with maps of communities that may have few alternative water sources.",
      "Working with a teammate in economics, I used Python to map priority areas for field visits in the Nyando plain. We gave equal weight to modelled flood exposure and distance to the nearest recorded water point.",
      "I tested two alternative weightings. Each retained eight of the original ten priority areas, giving responders a starting point for checking which sources still work and who can reach them."
    ],
    "images": [
      [
        "images/fig01_priority_areas_v2.svg",
        "Priority areas for post-flood field visits"
      ],
      [
        "images/fig02_priority_components_v2.svg",
        "Flood exposure and distance to recorded water points"
      ]
    ],
    "cover": "images/waterguard_cover_priority_a_v2.svg",
    "credit": "Global Sustainability Challenge | Team project, 2026–27"
  },
  {
    "id": "trees",
    "title": "Mapping tree scarcity in Wuhan",
    "role": "Independent research | Wuhan, China",
    "cover": "images/icc/icc_cover_B_comparison.svg",
    "paragraphs": [
      "I compared Dynamic World and ESA WorldCover on a common 250 m grid to see whether the two satellite maps agreed on where tree cover was lowest in central Wuhan.",
      "When I assigned each pixel its most frequent land cover class in Dynamic World for 2021, 85% of grid cells tied at zero tree cover. ESA WorldCover mapped trees in most of those cells.",
      "I used Dynamic World’s tree probabilities to rank the areas that had tied. The resulting rankings agreed more closely with WorldCover, making probabilities a useful starting point for identifying where to investigate tree scarcity."
    ],
    "images": [
      ["images/icc/icc_01_tree_share.svg", "Tree cover in Dynamic World and ESA WorldCover"],
      ["images/icc/icc_02_rank_agreement.svg", "Tree scarcity rankings among 479 tied grid cells"]
    ],
    "credit": "Abstract submitted to the 33rd International Cartographic Conference (2027)"
  },
  {
    "id": "breaks",
    "title": "Where can cleaning workers rest?",
    "role": "Fieldwork and survey analysis | Wuhan, China",
    "paragraphs": [
      "In Wuhan, some cleaners took breaks in storage rooms or under stairs, concerned that supervisors might see them resting and assume they were neglecting their duties.",
      "I interviewed women working as cleaners, observed their routines and analysed survey responses. Across five types of workplace, our team found that even when space was available, workers on standby could struggle to take an uninterrupted break.",
      "We proposed dedicated rest spaces with drinking water and lockers, alongside scheduled breaks that workers could take even on busy days."
    ],
    "cover": "images/WUPEN-1.webp",
    "figureCredit": "Figures by the WUPENiCity project team",
    "images": [
      [
        "images/WUPEN-1.webp",
        "Where cleaners took breaks"
      ],
      [
        "images/WUPEN-2-2.webp",
        "Work and rest across five types of workplace"
      ]
    ],
    "credit": "First prize, WUPENiCity International Competition on Urban Sustainability Reports (2025)"
  },
  {
    "id": "vienna",
    "title": "Outdoor comfort at a disused railway site in Vienna",
    "role": "Microclimate analysis | Vienna, Austria",
    "cover": "images/vienna/share-the-slice.jpeg",
    "paragraphs": [
      "Our team proposed a community kitchen and gardens on former railway land in Vienna’s 15th district. I ran microclimate simulations in infrared.city to compare wind speeds and summer thermal comfort under the existing and proposed layouts.",
      "In a strong-wind scenario, the model showed a small increase in the area with comfortable wind speeds. Summer heat patterns were similar across the neighbourhood, with localised warmer spots along the proposed buildings.",
      "For the proposed kitchen and gardens, the results suggest checking shade and shelter at the building edges before deciding where to place outdoor seating."
    ],
    "images": [
      ["images/vienna/original_wind.png", "Wind speed under the existing and proposed layouts", "images/vienna/design_wind.png"],
      ["images/vienna/original_thermal.png", "Summer thermal comfort under the two layouts", "images/vienna/design_thermal.png"]
    ],
    "figureCredit": "Simulations by Xia Wu | Design by the Share the Slice team",
    "credit": "Green.Building.Solutions. Summer University (2025)"
  },
  {
    "id": "xiaochang",
    "title": "Planning for growth in Xiaochang County",
    "role": "Population projections and land-use planning | Hubei, China",
    "cover": "images/xiaochang/zones.webp",
    "paragraphs": [
      "I projected Xiaochang’s population to 2035 and estimated how much land its towns would need. I then mapped the areas set aside for farming and ecological protection to help draw the proposed urban development boundary.",
      "Our proposal concentrated growth around the existing county seat, with farmland protection across much of the west. In the forested east, the plan distinguished areas requiring strict protection from surrounding land where limited development could be considered."
    ],
    "images": [
      ["images/xiaochang/boundaries.webp", "Proposed farmland, ecological and urban development boundaries"],
      ["images/xiaochang/zones.webp", "Proposed land-use zones for 2035"]
    ],
    "credit": "Team studio | Proposed county spatial plan for 2025–2035"
  }
];
