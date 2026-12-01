// Candidate bar, preedit and popup styles shared with the rebuilt studio.
const classicBase = {
  "light": {
    "keyboardHeight": 221,
    "keyboardStyle": {
      "insets": {
        "top": 2,
        "bottom": 2,
        "left": 2,
        "right": 2
      },
      "backgroundStyle": "keyboardBackground"
    },
    "keyboardBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#d9e2e8",
      "highlightColor": "#d9e2e8",
      "cornerRadius": 0,
      "insets": {
        "top": 0,
        "bottom": 0,
        "left": 0,
        "right": 0
      }
    },
    "preeditHeight": 20,
    "preeditStyle": {
      "insets": {
        "left": 8,
        "top": 2
      },
      "backgroundStyle": "keyboardBackground",
      "foregroundStyle": "preeditText"
    },
    "preeditText": {
      "textColor": "#142330",
      "fontSize": 14,
      "fontWeight": 0
    },
    "toolbarHeight": 36,
    "toolbarStyle": {
      "backgroundStyle": "toolbarBackground"
    },
    "toolbarBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#c9d8e0",
      "highlightColor": "#c9d8e0",
      "cornerRadius": 0,
      "insets": {
        "top": 0,
        "bottom": 0,
        "left": 0,
        "right": 0
      }
    },
    "toolbarKeyBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#c9d8e0",
      "highlightColor": "#addfcd",
      "cornerRadius": 6,
      "insets": {
        "top": 2,
        "bottom": 2,
        "left": 2,
        "right": 2
      }
    },
    "horizontalCandidatesStyle": {
      "backgroundStyle": "toolbarBackground"
    },
    "verticalCandidatesStyle": {
      "backgroundStyle": "keyboardBackground"
    },
    "horizontalCandidatesLayout": [
      {
        "HStack": {
          "subviews": [
            {
              "Cell": "candidateRow"
            },
            {
              "Cell": "expandCandidates"
            }
          ]
        }
      }
    ],
    "verticalCandidatesLayout": [
      {
        "HStack": {
          "subviews": [
            {
              "Cell": "candidateGrid"
            }
          ]
        }
      },
      {
        "HStack": {
          "style": "candidateControls",
          "subviews": [
            {
              "Cell": "collapseCandidates"
            },
            {
              "Cell": "previousCandidates"
            },
            {
              "Cell": "nextCandidates"
            },
            {
              "Cell": "deleteCandidateInput"
            }
          ]
        }
      }
    ],
    "candidateRow": {
      "type": "horizontalCandidates",
      "size": {
        "width": "7/8"
      },
      "candidateStyle": "candidateText"
    },
    "candidateGrid": {
      "type": "verticalCandidates",
      "maxColumns": 6,
      "maxRows": 4,
      "candidateStyle": "candidateText"
    },
    "candidateControls": {
      "size": {
        "height": 34
      }
    },
    "candidateText": {
      "textColor": "#142330",
      "indexColor": "#142330",
      "commentColor": "#142330",
      "preferredTextColor": "#142330",
      "preferredIndexColor": "#142330",
      "preferredCommentColor": "#142330",
      "preferredBackgroundColor": "#addfcd",
      "textFontSize": 20,
      "indexFontSize": 12,
      "commentFontSize": 11
    },
    "holdBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#bdd0d9",
      "highlightColor": "#bdd0d9",
      "cornerRadius": 8,
      "insets": {
        "top": 0,
        "bottom": 0,
        "left": 0,
        "right": 0
      }
    },
    "holdSelected": {
      "buttonStyleType": "geometry",
      "normalColor": "#addfcd",
      "highlightColor": "#addfcd",
      "cornerRadius": 6,
      "insets": {
        "top": 2,
        "bottom": 2,
        "left": 2,
        "right": 2
      }
    },
    "expandCandidates": {
      "size": {
        "width": "1/8"
      },
      "action": {
        "shortcut": "#candidatesBarStateToggle"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "expandCandidatesLabel"
    },
    "expandCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "⌄",
      "normalColor": "#142330",
      "highlightColor": "#142330",
      "fontSize": 13
    },
    "collapseCandidates": {
      "action": {
        "shortcut": "#candidatesBarStateToggle"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "collapseCandidatesLabel"
    },
    "collapseCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "收合",
      "normalColor": "#142330",
      "highlightColor": "#142330",
      "fontSize": 13
    },
    "previousCandidates": {
      "action": {
        "shortcut": "#verticalCandidatesPageUp"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "previousCandidatesLabel"
    },
    "previousCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "上頁",
      "normalColor": "#142330",
      "highlightColor": "#142330",
      "fontSize": 13
    },
    "nextCandidates": {
      "action": {
        "shortcut": "#verticalCandidatesPageDown"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "nextCandidatesLabel"
    },
    "nextCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "下頁",
      "normalColor": "#142330",
      "highlightColor": "#142330",
      "fontSize": 13
    },
    "deleteCandidateInput": {
      "action": "backspace",
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "deleteCandidateInputLabel"
    },
    "deleteCandidateInputLabel": {
      "buttonStyleType": "text",
      "text": "⌫",
      "normalColor": "#142330",
      "highlightColor": "#142330",
      "fontSize": 13
    }
  },
  "dark": {
    "keyboardHeight": 221,
    "keyboardStyle": {
      "insets": {
        "top": 2,
        "bottom": 2,
        "left": 2,
        "right": 2
      },
      "backgroundStyle": "keyboardBackground"
    },
    "keyboardBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#1d2933",
      "highlightColor": "#1d2933",
      "cornerRadius": 0,
      "insets": {
        "top": 0,
        "bottom": 0,
        "left": 0,
        "right": 0
      }
    },
    "preeditHeight": 20,
    "preeditStyle": {
      "insets": {
        "left": 8,
        "top": 2
      },
      "backgroundStyle": "keyboardBackground",
      "foregroundStyle": "preeditText"
    },
    "preeditText": {
      "textColor": "#f4f8fa",
      "fontSize": 14,
      "fontWeight": 0
    },
    "toolbarHeight": 36,
    "toolbarStyle": {
      "backgroundStyle": "toolbarBackground"
    },
    "toolbarBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#263641",
      "highlightColor": "#263641",
      "cornerRadius": 0,
      "insets": {
        "top": 0,
        "bottom": 0,
        "left": 0,
        "right": 0
      }
    },
    "toolbarKeyBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#263641",
      "highlightColor": "#50796d",
      "cornerRadius": 6,
      "insets": {
        "top": 2,
        "bottom": 2,
        "left": 2,
        "right": 2
      }
    },
    "horizontalCandidatesStyle": {
      "backgroundStyle": "toolbarBackground"
    },
    "verticalCandidatesStyle": {
      "backgroundStyle": "keyboardBackground"
    },
    "horizontalCandidatesLayout": [
      {
        "HStack": {
          "subviews": [
            {
              "Cell": "candidateRow"
            },
            {
              "Cell": "expandCandidates"
            }
          ]
        }
      }
    ],
    "verticalCandidatesLayout": [
      {
        "HStack": {
          "subviews": [
            {
              "Cell": "candidateGrid"
            }
          ]
        }
      },
      {
        "HStack": {
          "style": "candidateControls",
          "subviews": [
            {
              "Cell": "collapseCandidates"
            },
            {
              "Cell": "previousCandidates"
            },
            {
              "Cell": "nextCandidates"
            },
            {
              "Cell": "deleteCandidateInput"
            }
          ]
        }
      }
    ],
    "candidateRow": {
      "type": "horizontalCandidates",
      "size": {
        "width": "7/8"
      },
      "candidateStyle": "candidateText"
    },
    "candidateGrid": {
      "type": "verticalCandidates",
      "maxColumns": 6,
      "maxRows": 4,
      "candidateStyle": "candidateText"
    },
    "candidateControls": {
      "size": {
        "height": 34
      }
    },
    "candidateText": {
      "textColor": "#f4f8fa",
      "indexColor": "#f4f8fa",
      "commentColor": "#f4f8fa",
      "preferredTextColor": "#f4f8fa",
      "preferredIndexColor": "#f4f8fa",
      "preferredCommentColor": "#f4f8fa",
      "preferredBackgroundColor": "#50796d",
      "textFontSize": 20,
      "indexFontSize": 12,
      "commentFontSize": 11
    },
    "holdBackground": {
      "buttonStyleType": "geometry",
      "normalColor": "#263641",
      "highlightColor": "#263641",
      "cornerRadius": 8,
      "insets": {
        "top": 0,
        "bottom": 0,
        "left": 0,
        "right": 0
      }
    },
    "holdSelected": {
      "buttonStyleType": "geometry",
      "normalColor": "#50796d",
      "highlightColor": "#50796d",
      "cornerRadius": 6,
      "insets": {
        "top": 2,
        "bottom": 2,
        "left": 2,
        "right": 2
      }
    },
    "expandCandidates": {
      "size": {
        "width": "1/8"
      },
      "action": {
        "shortcut": "#candidatesBarStateToggle"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "expandCandidatesLabel"
    },
    "expandCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "⌄",
      "normalColor": "#f4f8fa",
      "highlightColor": "#f4f8fa",
      "fontSize": 13
    },
    "collapseCandidates": {
      "action": {
        "shortcut": "#candidatesBarStateToggle"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "collapseCandidatesLabel"
    },
    "collapseCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "收合",
      "normalColor": "#f4f8fa",
      "highlightColor": "#f4f8fa",
      "fontSize": 13
    },
    "previousCandidates": {
      "action": {
        "shortcut": "#verticalCandidatesPageUp"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "previousCandidatesLabel"
    },
    "previousCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "上頁",
      "normalColor": "#f4f8fa",
      "highlightColor": "#f4f8fa",
      "fontSize": 13
    },
    "nextCandidates": {
      "action": {
        "shortcut": "#verticalCandidatesPageDown"
      },
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "nextCandidatesLabel"
    },
    "nextCandidatesLabel": {
      "buttonStyleType": "text",
      "text": "下頁",
      "normalColor": "#f4f8fa",
      "highlightColor": "#f4f8fa",
      "fontSize": 13
    },
    "deleteCandidateInput": {
      "action": "backspace",
      "backgroundStyle": "toolbarKeyBackground",
      "foregroundStyle": "deleteCandidateInputLabel"
    },
    "deleteCandidateInputLabel": {
      "buttonStyleType": "text",
      "text": "⌫",
      "normalColor": "#f4f8fa",
      "highlightColor": "#f4f8fa",
      "fontSize": 13
    }
  }
};
