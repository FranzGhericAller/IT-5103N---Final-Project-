import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import PokemonCard from '@/components/cards/PokemonCard';
import {useAppDispatch, useAppSelector} from '@/store';
import {
  loadPokemonDetail,
  loadPokemonPage,
  runSearch,
  loadRecentSearches,
} from '@/store/pokedexSlice';
import {toggleFavorite} from '@/store/pokedexSlice';
import {useTheme} from '@/theme';
import {useVoiceSearch} from '@/services/voice';

const PokedexScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const {colors} = useTheme();
  const {list, status, hasMore, recentSearches, page} = useAppSelector(
    state => state.pokedex,
  );
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!list.length) {
      dispatch(loadPokemonPage(0));
      dispatch(loadRecentSearches());
    }
  }, [dispatch, list.length]);

  const handleLoadMore = () => {
    if (status === 'loading' || !hasMore) {
      return;
    }
    dispatch(loadPokemonPage(page + 1));
  };

  const handleSelect = async (id: number) => {
    await dispatch(loadPokemonDetail(id));
    navigation.navigate('PokemonDetail' as never);
  };

  const handleSearch = () => {
    if (query.trim()) {
      dispatch(runSearch(query.trim()));
    }
  };

  const {start, listening} = useVoiceSearch(text => {
    setQuery(text);
    dispatch(runSearch(text));
  });

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      {/* Enhanced Header with Pokéball decoration */}
      <View style={styles.headerContainer}>
        <View style={styles.headerContent}>
          <View style={styles.titleRow}>
            <View style={[styles.pokeballIcon, {backgroundColor: '#FF5350'}]}>
              <View style={styles.pokeballCenter}>
                <View style={[styles.pokeballInner, {backgroundColor: colors.background}]} />
              </View>
            </View>
            <View style={styles.headerText}>
              <Text style={[styles.headerTitle, {color: colors.text}]}>
                Pokédex
              </Text>
              <Text style={[styles.headerSubtitle, {color: colors.muted}]}>
                {list.length} Pokémon discovered
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.huntButton}
            onPress={() => navigation.navigate('Hunt' as never)}>
            <Icon name="locate" size={20} color="#fff" />
            <Text style={styles.huntButtonText}>Hunt</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Enhanced Search Section */}
      <View style={[styles.searchSection, {backgroundColor: colors.card}]}>
        <View style={[styles.searchContainer, {backgroundColor: colors.background}]}>
          <Icon name="search-outline" size={20} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, {color: colors.text}]}
            placeholder="Search Pokémon by name, type, or ID..."
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => setQuery('')}
              style={styles.clearButton}>
              <Icon name="close" size={20} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.searchActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.searchButton]}
            onPress={handleSearch}>
            <Icon name="arrow-forward-outline" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Search</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.voiceButton,
              listening && styles.voiceButtonActive,
            ]}
            onPress={start}>
            <Icon
              name={listening ? 'mic' : 'mic-outline'}
              size={18}
              color="#fff"
            />
            <Text style={styles.actionButtonText}>
              {listening ? 'Listening...' : 'Voice'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Searches with improved design */}
      {recentSearches.length > 0 && (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Icon name="time-outline" size={16} color={colors.muted} />
            <Text style={[styles.recentTitle, {color: colors.muted}]}>
              Recent Searches
            </Text>
          </View>
          <View style={styles.recentChips}>
            {recentSearches.map(item => (
              <TouchableOpacity
                key={item}
                style={[styles.recentChip, {backgroundColor: `${colors.primary}15`}]}
                onPress={() => {
                  setQuery(item);
                  dispatch(runSearch(item));
                }}>
                <Text style={[styles.recentChipText, {color: colors.primary}]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Pokémon List */}
      <FlatList
        data={list}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={status === 'loading'}
            onRefresh={() => dispatch(loadPokemonPage(0))}
            tintColor={colors.primary}
          />
        }
        renderItem={({item}) => (
          <PokemonCard
            pokemon={item}
            onPress={() => handleSelect(item.id)}
            rightAccessory={
              <TouchableOpacity
                onPress={() => dispatch(toggleFavorite(item.id))}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                style={styles.favoriteButton}>
                <Icon
                  name={item.favorite ? 'star' : 'star-outline'}
                  color={item.favorite ? '#FFD700' : colors.muted}
                  size={24}
                />
              </TouchableOpacity>
            }
          />
        )}
        ListFooterComponent={
          status === 'loading' ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={[styles.loadingText, {color: colors.muted}]}>
                Loading Pokémon...
              </Text>
            </View>
          ) : hasMore ? (
            <TouchableOpacity 
              style={[styles.loadMoreButton, {backgroundColor: colors.primary}]} 
              onPress={handleLoadMore}>
              <Icon name="add-circle" size={20} color="#fff" />
              <Text style={styles.loadMoreText}>Load More Pokémon</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.endMessage}>
              <Icon name="checkmark-circle-outline" size={32} color={colors.primary} />
              <Text style={[styles.endMessageText, {color: colors.muted}]}>
                You've caught them all!
              </Text>
              <Text style={[styles.endMessageSubtext, {color: colors.muted}]}>
                All available Pokémon loaded
              </Text>
            </View>
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pokeballIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    shadowColor: '#FF5350',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  pokeballCenter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pokeballInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#333',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
    fontWeight: '500',
  },
  huntButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#3B82F6',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  huntButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  searchSection: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    fontWeight: '500',
  },
  clearButton: {
    padding: 4,
  },
  searchActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  searchButton: {
    backgroundColor: '#FF5350',
    shadowColor: '#FF5350',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  voiceButton: {
    backgroundColor: '#8B5CF6',
    shadowColor: '#8B5CF6',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  voiceButtonActive: {
    backgroundColor: '#7C3AED',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  recentSection: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  recentTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  recentChipText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  favoriteButton: {
    padding: 8,
  },
  loadingFooter: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  loadMoreText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  endMessage: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  endMessageText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },
  endMessageSubtext: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default PokedexScreen;