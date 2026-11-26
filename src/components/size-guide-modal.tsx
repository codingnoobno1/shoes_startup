"use client";

import { CloseIcon } from "@/components/icons";

export function SizeGuideModal({
  open,
  category,
  onClose,
}: {
  open: boolean;
  category: string;
  onClose: () => void;
}) {
  if (!open) return null;
  const isShoes = category.toLowerCase().includes("shoe") || category.toLowerCase().includes("footwear");

  return (
    <div className="modalOverlay" role="dialog" aria-modal="true" aria-label="Size guide">
      <div className="modalCard">
        <div className="modalHead">
          <div>
            <span className="eyebrow">Luca Brasi Fit Reference</span>
            <h2>{isShoes ? "Men's Leather Footwear Size Chart" : "Men's Tailored Apparel Size Chart"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close size guide">
            <CloseIcon />
          </button>
        </div>

        {isShoes ? (
          <div className="shippingTableWrap">
            <table className="shippingTable">
              <thead><tr><th>UK / India Size</th><th>EU Size</th><th>US Size</th><th>Foot Length (cm)</th></tr></thead>
              <tbody>
                <tr><td>6</td><td>40</td><td>7</td><td>25.1 cm</td></tr>
                <tr><td>7</td><td>41</td><td>8</td><td>25.9 cm</td></tr>
                <tr><td>8</td><td>42</td><td>9</td><td>26.8 cm</td></tr>
                <tr><td>9</td><td>43</td><td>10</td><td>27.6 cm</td></tr>
                <tr><td>10</td><td>44</td><td>11</td><td>28.4 cm</td></tr>
                <tr><td>11</td><td>45</td><td>12</td><td>29.2 cm</td></tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="shippingTableWrap">
            <table className="shippingTable">
              <thead><tr><th>Size</th><th>Blazer / Vest</th><th>Chest (in)</th><th>Shoulder (in)</th><th>Waist (in)</th></tr></thead>
              <tbody>
                <tr><td>S</td><td>36</td><td>38</td><td>17.0</td><td>30–32</td></tr>
                <tr><td>M</td><td>38</td><td>40</td><td>17.5</td><td>32–34</td></tr>
                <tr><td>L</td><td>40</td><td>42</td><td>18.2</td><td>34–36</td></tr>
                <tr><td>XL</td><td>42</td><td>44</td><td>19.0</td><td>36–38</td></tr>
                <tr><td>XXL</td><td>44–46</td><td>46–48</td><td>19.8</td><td>38–40</td></tr>
              </tbody>
            </table>
          </div>
        )}
        <p className="modalTip">Tip: If you are between sizes or prefer a relaxed fit over layers, select one size up.</p>
      </div>
    </div>
  );
}
