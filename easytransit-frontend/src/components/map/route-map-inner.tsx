"use client";

import { useEffect, useRef } from "react";
import "ol/ol.css";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import OSM from "ol/source/OSM";
import VectorSource from "ol/source/Vector";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import LineString from "ol/geom/LineString";
import { Circle as CircleStyle, Fill, Stroke, Style, Text } from "ol/style";
import { fromLonLat, toLonLat } from "ol/proj";
import { boundingExtent } from "ol/extent";

export type LonLat = [number, number];

export interface RouteMapProps {
  origin: LonLat | null;
  destination: LonLat | null;
  /** [longitude, latitude] positions returned by the backend route calculation. */
  routeCoordinates?: Array<[number, number]> | null;
  onPick?: (coordinate: LonLat) => void;
  className?: string;
}

// Nigeria-wide default view until the driver chooses points.
const DEFAULT_CENTER: LonLat = [8.0, 9.4];
const DEFAULT_ZOOM = 6;

function pinStyle(label: string, fill: string, textColor: string) {
  return new Style({
    image: new CircleStyle({
      radius: 11,
      fill: new Fill({ color: fill }),
      stroke: new Stroke({ color: "#ffffff", width: 3 }),
    }),
    text: new Text({
      text: label,
      font: "700 12px Manrope Variable, Inter Variable, sans-serif",
      fill: new Fill({ color: textColor }),
    }),
  });
}

export default function RouteMapInner({ origin, destination, routeCoordinates, onPick, className }: RouteMapProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const sourceRef = useRef<VectorSource | null>(null);
  const onPickRef = useRef(onPick);

  useEffect(() => {
    onPickRef.current = onPick;
  });

  useEffect(() => {
    if (!elementRef.current) return undefined;

    const source = new VectorSource();
    sourceRef.current = source;

    const map = new Map({
      target: elementRef.current,
      layers: [new TileLayer({ source: new OSM() }), new VectorLayer({ source })],
      view: new View({ center: fromLonLat(DEFAULT_CENTER), zoom: DEFAULT_ZOOM }),
    });

    map.on("click", (event) => {
      if (!onPickRef.current) return;
      const [lng, lat] = toLonLat(event.coordinate);
      onPickRef.current([Number(lng.toFixed(6)), Number(lat.toFixed(6))]);
    });

    mapRef.current = map;

    return () => {
      map.setTarget(undefined);
      map.dispose();
      mapRef.current = null;
      sourceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const source = sourceRef.current;
    const map = mapRef.current;
    if (!source || !map) return;

    source.clear();

    const positions: LonLat[] = [];

    if (routeCoordinates && routeCoordinates.length > 1) {
      const line = new Feature(new LineString(routeCoordinates.map((c) => fromLonLat(c))));
      line.setStyle(new Style({ stroke: new Stroke({ color: "#0B6E4F", width: 5 }) }));
      source.addFeature(line);
      positions.push(...routeCoordinates);
    }

    if (origin) {
      const pin = new Feature(new Point(fromLonLat(origin)));
      pin.setStyle(pinStyle("A", "#10995F", "#0D1B17"));
      source.addFeature(pin);
      positions.push(origin);
    }

    if (destination) {
      const pin = new Feature(new Point(fromLonLat(destination)));
      pin.setStyle(pinStyle("B", "#0D1B17", "#F6F7F4"));
      source.addFeature(pin);
      positions.push(destination);
    }

    if (positions.length > 1) {
      map.getView().fit(boundingExtent(positions.map((p) => fromLonLat(p))), {
        padding: [48, 48, 48, 48],
        maxZoom: 16,
        duration: 250,
      });
    } else if (positions.length === 1) {
      map.getView().animate({ center: fromLonLat(positions[0]), zoom: 13, duration: 250 });
    }
  }, [origin, destination, routeCoordinates]);

  return <div ref={elementRef} className={className} role="application" aria-label="Route map" />;
}
